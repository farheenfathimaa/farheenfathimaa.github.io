GCP MLOps Pipeline assets

Card images, in slideshow order:
 1. gcp-mlops-architecture.png   architecture diagram (16:9); architecture-full.png = large version
 2. offline-checks.png           lint, tests, local training and offline compile (your screenshot)
 3. compiled-pipeline.png        compiled pipeline: deploy_model switch gates endpoint-create / model-deploy
 4. docker-run.png               training container run (same accuracy 0.9649)
 5. actions-run.png              GitHub Actions: latest run passes
 workflow-dispatch.png           optional: workflow file with the deploy switch

gcp-offline-demo-captioned.mp4  offline verification + clearly labeled design walkthrough (2:04).
                                Upload to YouTube as Unlisted; do not commit the .mp4.

Only needed if you ever run it on GCP: sample_request.json (2 test rows, expected predictions [0, 1]).
