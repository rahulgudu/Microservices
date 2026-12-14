#!/usr/bin/env bash
set -euo pipefail

# This recovery command is deliberately limited to the local development cluster.
repo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
kube=(kubectl --context docker-desktop --request-timeout=15s)

if ! "${kube[@]}" get --raw=/readyz; then
  echo >&2 "Start Docker Desktop, enable Kubernetes, wait until it is running, then rerun this script."
  exit 1
fi

"${kube[@]}" -n ingress-nginx rollout restart deployment/ingress-nginx-controller
if ! "${kube[@]}" -n ingress-nginx rollout status deployment/ingress-nginx-controller --timeout=180s; then
  "${kube[@]}" -n ingress-nginx get pods,svc,endpointslices -o wide
  "${kube[@]}" -n ingress-nginx logs deployment/ingress-nginx-controller --tail=80
  exit 1
fi

# Ask the API server to call the admission webhook without changing resources.
"${kube[@]}" apply --dry-run=server -f "$repo_dir/infra/k8s/ingress-srv.yaml"
echo "Ingress validation succeeded. Run: IMAGE_TAG=auth skaffold dev"
