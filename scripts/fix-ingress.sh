#!/usr/bin/env bash
set -euo pipefail

# This recovery command is deliberately limited to the local development cluster.
repo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
kube=(kubectl --context docker-desktop --request-timeout=15s)

if ! "${kube[@]}" get --raw=/readyz; then
  echo >&2 "Start Docker Desktop, enable Kubernetes, wait until it is running, then rerun this script."
  exit 1
fi

# Avoid interrupting a controller whose webhook is already working.
if "${kube[@]}" apply --dry-run=server -f "$repo_dir/infra/k8s/ingress-srv.yaml"; then
  "${kube[@]}" apply --dry-run=server --validate=strict -f "$repo_dir/infra/k8s/"
  echo "Ingress validation succeeded. Run: IMAGE_TAG=auth skaffold dev"
  exit 0
fi

"${kube[@]}" -n ingress-nginx rollout restart deployment/ingress-nginx-controller
if ! "${kube[@]}" -n ingress-nginx rollout status deployment/ingress-nginx-controller --timeout=180s; then
  "${kube[@]}" -n ingress-nginx get pods,svc,endpointslices -o wide
  "${kube[@]}" -n ingress-nginx logs deployment/ingress-nginx-controller --tail=80
  exit 1
fi

# Pod readiness can precede admission Service connectivity after a restart.
# Retry only this transient connection failure; report other errors immediately.
retry_deadline=$((SECONDS + 60))
while true; do
  if validation_output=$("${kube[@]}" apply --dry-run=server -f "$repo_dir/infra/k8s/ingress-srv.yaml" 2>&1); then
    echo "$validation_output"
    break
  fi
  if [[ "$validation_output" != *"failed calling webhook"* ||
        ( "$validation_output" != *"connection refused"* &&
          "$validation_output" != *"context deadline exceeded"* ) ||
        "$SECONDS" -ge "$retry_deadline" ]]; then
    echo >&2 "$validation_output"
    "${kube[@]}" -n ingress-nginx get pods,svc,endpointslices -o wide
    "${kube[@]}" -n ingress-nginx logs deployment/ingress-nginx-controller --tail=80
    exit 1
  fi
  echo "Admission webhook is not reachable yet; retrying in 5 seconds..."
  sleep 5
done

# Check the remaining manifests too, including strict field-name validation.
"${kube[@]}" apply --dry-run=server --validate=strict -f "$repo_dir/infra/k8s/"
echo "Ingress validation succeeded. Run: IMAGE_TAG=auth skaffold dev"
