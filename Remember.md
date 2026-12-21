## (since we have added the :auth as tag)

```PowerShell
IMAGE_TAG=auth skaffold dev
```

Next time you see 502, run:

```
kubectl logs deploy/auth-depl --tail=50
```

If deployment fails with `validate.nginx.ingress.kubernetes.io` and
`connection refused`, start Docker Desktop and wait for Kubernetes to be running.
From the project root, restart the local ingress controller, wait for its rollout,
verify admission using a server dry run, and start development again:

```bash
bash scripts/fix-ingress.sh && IMAGE_TAG=auth skaffold dev
```

The script targets only `docker-desktop`. If it fails, the command stops before
starting Skaffold. It preserves the admission webhook configuration.
It first checks the webhook and restarts the controller only if validation fails.
After a restart, it retries webhook connection refusals and timeouts for about
one minute and validates all manifests before starting Skaffold.

If Kubernetes reports an unknown field such as `vlaueFrom`, fix the YAML field
name (`valueFrom` in this case). Restarting ingress does not fix manifest typos.
