#!/usr/bin/env bash
# Sets up Google Cloud for Mise, one time. Run it in Google Cloud Shell:
#
#   bash deploy/google-setup.sh PROJECT_ID
#
# It makes a project only for Mise, and lets GitHub Actions deploy from the main
# branch without a stored key. It is safe to run again. It asks for the database
# address, and puts it in Secret Manager. It never shows a secret.
set -euo pipefail

PROJECT=${1:?Usage: bash deploy/google-setup.sh PROJECT_ID}
REGION=us-central1
REPO=NicLedoux/mise
BUDGET=5USD
RUNNER=mise-run@$PROJECT.iam.gserviceaccount.com
DEPLOYER=mise-deploy@$PROJECT.iam.gserviceaccount.com

step() { printf '\n== %s\n' "$*"; }
have() { "$@" >/dev/null 2>&1; }
# New projects and accounts take a moment before Google knows them everywhere.
retry() {
  for _ in 1 2 3 4 5 6; do
    "$@" >/dev/null && return
    sleep 10
  done
  return 1
}

step 'Project and billing'
have gcloud projects describe "$PROJECT" ||
  gcloud projects create "$PROJECT" --name=Mise
BILLING=$(gcloud billing accounts list --filter=open=true --format='value(ACCOUNT_ID)')
if [ "$(wc -w <<<"$BILLING")" -ne 1 ]; then
  echo 'This needs exactly one open billing account. Yours:'
  gcloud billing accounts list
  exit 1
fi
gcloud billing projects link "$PROJECT" --billing-account="$BILLING" >/dev/null
gcloud config set project "$PROJECT" 2>/dev/null
gcloud services enable run.googleapis.com artifactregistry.googleapis.com \
  secretmanager.googleapis.com iamcredentials.googleapis.com sts.googleapis.com \
  cloudscheduler.googleapis.com billingbudgets.googleapis.com

step "Budget alert at $BUDGET a month, for the whole billing account"
if ! gcloud billing budgets list --billing-account="$BILLING" \
  --format='value(displayName)' | grep -qx 'Monthly alert'; then
  retry gcloud billing budgets create --billing-account="$BILLING" \
    --display-name='Monthly alert' --budget-amount="$BUDGET" \
    --threshold-rule=percent=0.5 --threshold-rule=percent=1.0
fi

step 'Place for the containers. It keeps the last 3.'
have gcloud artifacts repositories describe mise --location="$REGION" ||
  gcloud artifacts repositories create mise --location="$REGION" \
    --repository-format=docker
POLICY=$(mktemp)
cat >"$POLICY" <<'JSON'
[
  { "name": "delete-old", "action": { "type": "Delete" }, "condition": { "tagState": "any", "olderThan": "1d" } },
  { "name": "keep-3", "action": { "type": "Keep" }, "mostRecentVersions": { "keepCount": 3 } }
]
JSON
gcloud artifacts repositories set-cleanup-policies mise --location="$REGION" \
  --policy="$POLICY" --no-dry-run >/dev/null
rm "$POLICY"

step 'Accounts: one runs Mise, one deploys it'
for name in mise-run mise-deploy; do
  have gcloud iam service-accounts describe "$name@$PROJECT.iam.gserviceaccount.com" ||
    gcloud iam service-accounts create "$name"
done

step 'Secrets'
if ! have gcloud secrets versions access latest --secret=mise-jwt-secret; then
  have gcloud secrets describe mise-jwt-secret || gcloud secrets create mise-jwt-secret
  openssl rand -base64 48 | tr -d '\n' |
    gcloud secrets versions add mise-jwt-secret --data-file=- >/dev/null
fi
if ! have gcloud secrets versions access latest --secret=mise-database-url; then
  read -rsp 'Paste the MongoDB address (it stays hidden), then press Enter: ' DATABASE_URL
  echo
  # Without a name after the host, MongoDB uses a database called "test".
  if [[ ! $DATABASE_URL =~ ^mongodb(\+srv)?://[^/@]+:[^/@]+@[^/]+/[A-Za-z0-9_-]+(\?.*)?$ ]] ||
    [[ $DATABASE_URL == *'<'* ]]; then
    echo 'That does not look right. It must have the real password, and "/mise" before the "?".'
    exit 1
  fi
  have gcloud secrets describe mise-database-url || gcloud secrets create mise-database-url
  printf '%s' "$DATABASE_URL" |
    gcloud secrets versions add mise-database-url --data-file=- >/dev/null
  unset DATABASE_URL
fi
for secret in mise-jwt-secret mise-database-url; do
  retry gcloud secrets add-iam-policy-binding "$secret" \
    --member="serviceAccount:$RUNNER" --role=roles/secretmanager.secretAccessor
done

step 'Public address, with a test page until the first deploy'
have gcloud run services describe mise --region="$REGION" ||
  gcloud run deploy mise --region="$REGION" --allow-unauthenticated \
    --image=us-docker.pkg.dev/cloudrun/container/hello --max-instances=1 \
    --service-account="$RUNNER"
URL=$(gcloud run services describe mise --region="$REGION" --format='value(status.url)')

step 'Deploys from GitHub, only from the main branch of this repository'
retry gcloud projects add-iam-policy-binding "$PROJECT" --condition=None \
  --member="serviceAccount:$DEPLOYER" --role=roles/run.developer
retry gcloud artifacts repositories add-iam-policy-binding mise --location="$REGION" \
  --member="serviceAccount:$DEPLOYER" --role=roles/artifactregistry.writer
retry gcloud iam service-accounts add-iam-policy-binding "$RUNNER" \
  --member="serviceAccount:$DEPLOYER" --role=roles/iam.serviceAccountUser
have gcloud iam workload-identity-pools describe github --location=global ||
  gcloud iam workload-identity-pools create github --location=global
have gcloud iam workload-identity-pools providers describe github \
  --workload-identity-pool=github --location=global ||
  gcloud iam workload-identity-pools providers create-oidc github \
    --workload-identity-pool=github --location=global \
    --issuer-uri=https://token.actions.githubusercontent.com \
    --attribute-mapping=google.subject=assertion.sub,attribute.repository=assertion.repository \
    --attribute-condition="assertion.repository == '$REPO' && assertion.ref == 'refs/heads/main'"
NUMBER=$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')
POOL=projects/$NUMBER/locations/global/workloadIdentityPools/github
retry gcloud iam service-accounts add-iam-policy-binding "$DEPLOYER" \
  --member="principalSet://iam.googleapis.com/$POOL/attribute.repository/$REPO" \
  --role=roles/iam.workloadIdentityUser

step 'Weekly visit, because Atlas pauses a free database after 30 quiet days'
have gcloud scheduler jobs describe mise-weekly --location="$REGION" ||
  gcloud scheduler jobs create http mise-weekly --location="$REGION" \
    --schedule='0 12 * * 1' --uri="$URL/api/v1/recipes" --http-method=GET >/dev/null

step 'Done. Add these as variables in the GitHub repository. They are not secret.'
echo "GCP_PROJECT            $PROJECT"
echo "GCP_REGION             $REGION"
echo "GCP_IDENTITY_PROVIDER  $POOL/providers/github"
