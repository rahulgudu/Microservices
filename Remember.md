* (since we have added the :auth as tag)

```PowerShell
IMAGE_TAG=auth skaffold dev
```

Next time you see 502, run:
```
kubectl logs deploy/auth-depl --tail=50
```