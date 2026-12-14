# Chore Management Pro

## Project Overview

Chore Management Pro is a web-based household chore management application developed as a Google Cloud Computing course project. It allows users to sign in with Google, create or join a shared household, and manage chores with other household members.

Users can create chores, assign them to one or more members, set due dates, mark chores as completed, and view household chore information on the dashboard. Household administrators can delete chores.

## Technologies and Cloud Services

### Application Technologies
- **Vue 3** – Frontend user interface.
- **TypeScript** – Application programming language.
- **Pinia** – Frontend state management.
- **Node.js and Express** – Backend API.
- **Firebase Authentication** – Google sign-in and user authentication.
- **Firebase Admin SDK** – Secure server-side access to Firebase services.

### Google Cloud Services

| Service | Purpose |
|---|---|
| Compute Engine | Hosts the frontend website on a virtual machine running Debian and Nginx. |
| Cloud Run | Hosts the backend Express API. |
| Cloud Firestore | Stores user accounts, household information, household members, and chores. |
| Cloud Storage | Provides private object storage for application images. |
| Cloud Build | Builds and deploys the backend when changes are pushed to the connected GitHub branch. |
| Firebase Authentication | Handles Google sign-in and user identity verification. |

## Cloud Architecture and Communication

The application uses a frontend/backend architecture. The frontend is hosted on a Compute Engine virtual machine, while the backend API runs separately on Cloud Run.

1. A user visits the application using the external IP address of the Compute Engine VM.
2. Nginx serves the built Vue frontend to the user's web browser.
3. The user signs in through Firebase Authentication using their Google account.
4. When the user performs an action, such as creating a chore or joining a household, the frontend sends an HTTP request to the Cloud Run API.
5. The frontend includes the user's Firebase ID token with authenticated API requests.
6. The backend verifies the token and uses the Firebase Admin SDK to access Cloud Firestore.
7. Firestore stores and retrieves the application's household, member, and chore information.
8. Cloud Storage is configured as private object storage for application images. The backend includes image upload and retrieval endpoints.

Cloud Run uses a dedicated Google Cloud service account to access the required Google Cloud resources. Firestore client-side access is restricted, so application data operations are handled through the authenticated backend.

## Setting Up the Application

### Requirements

- Node.js 22 or later
- npm
- Git
- A Google Cloud project with the required services enabled
- A Firebase project connected to the Google Cloud project

### 1. Clone the Repository

```bash
git clone -b backend https://github.com/williamsjgvsu/cloudcomp-household-chore-manager.git
cd cloudcomp-household-chore-manager
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Configure Frontend Environment Variables

Create a `.env.local` file in the project root. Add the Firebase web application configuration and backend API URL:

```env
VITE_API_URL=http://localhost:3000
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

Replace the example values with the configuration from your Firebase project. Do not commit environment files containing project configuration or credentials to the repository.

### 4. Run the Frontend

```bash
npm run dev
```

Vite starts a local development server. The terminal displays the local URL where the application can be accessed.

### 5. Set Up the Backend

Open a separate terminal:

```bash
cd backend
npm install
```

The backend uses Google Application Default Credentials to access Google Cloud services. Local development therefore requires appropriately configured Google Cloud credentials and permissions.

Build the backend:

```bash
npm run build
```

The backend also requires access to the Firebase project and the configured Cloud Storage bucket. Cloud Run uses its assigned service account for these permissions when deployed.

## Deployment

### Frontend – Compute Engine

The production frontend is hosted on a Compute Engine virtual machine running Debian and Nginx.

To update the deployed frontend after making changes:

```bash
git pull origin backend
npm install
npm run build
sudo cp -r dist/. /var/www/chore-management-pro/
```

Nginx serves the production files from `/var/www/chore-management-pro/`.

The VM must allow HTTP traffic through its network firewall configuration.

### Backend – Cloud Run

The Express backend is deployed as a Cloud Run service named `chore-api` in the `us-central1` region.

The Cloud Run service is connected to the GitHub repository and the `backend` branch through an automated build and deployment process using Cloud Build.

When backend changes are pushed to the connected branch, Cloud Build builds the backend container using `backend/Dockerfile` and deploys the updated service.

### Firebase and Google Cloud Configuration

The deployed application requires:
- Firebase Authentication with the Google sign-in provider enabled.
- The production website's domain or VM external IP added to Firebase Authentication's authorized domains.
- A Firestore database in the connected Google Cloud project.
- Firestore access permissions for the Cloud Run service account.
- A private Cloud Storage bucket and appropriate service account permissions.

## Source Code

GitHub repository:  
https://github.com/williamsjgvsu/cloudcomp-household-chore-manager

The project is maintained on the `backend` branch.