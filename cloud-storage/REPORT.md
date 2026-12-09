# Cloud Storage: Progress Report

We set up a Cloud Storage bucket (`cis437cloudproject-chore-images`) to store chore images. The bucket is private, with uniform bucket-level access and public access prevention turned on. Only the app's service account (`chore-api`) can read and write to it. We added a lifecycle rule that deletes images older than one year. Each household's photos go in their own folder, and we uploaded 9 stock images for common chores to a `stock/` folder. The setup and test scripts are in `cloud-storage/`, and we tested that the service account can upload, read and delete files.

**Remaining work:** Update the backend so the app can show the stock images, and test uploading photos through the app once Cloud Run and Compute Engine are running.
