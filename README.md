# **Onboarding  to PX Jenkins**

### Prerequisites

---

- The repository must be in a Bitbucket project that PX Jenkins checks in (currently PX, CHAPP, SCORE, PSW, RNM)
- Setup a master and develop branch in your bitbucket repository.

### Step 1: Configure the Branch

---

- Create a feature branch named like `feature/px-jenkins*`

### Step 2: Trigger the Initial Build

---

- Go to the Jenkins page for the Patient Experience project: [https://jenkins.px.nonprod.athenahealth.com/job/Patient%20Experience/](https://jenkins.px.nonprod.athenahealth.com/job/Patient%20Experience/)
- Click on the "Scan Organization Folder Now" button on the left side
-  should appear, and the branch will show up within that
  - The branch should auto-run the first time (and act basically as a no-op), triggering a successful build in Bitbucket

### Step 3: Merge into Develop

---

- Merge the dev branch into the `develop` branch
- Go to the Jenkins page for the  project: [https://jenkins.px.nonprod.athenahealth.com/job/Patient%20Experience/job//](https://jenkins.px.nonprod.athenahealth.com/job/Patient%20Experience/job//)
- Click on the "Scan Multibranch Pipeline Now" button
- The repository should now appear in the main Jenkins page: [https://jenkins.px.nonprod.athenahealth.com/](https://jenkins.px.nonprod.athenahealth.com/)

### Step 4: Deploy Global Stack

---

- Merge the dev branch into the `develop` branch
- Go to the Jenkins page for the FE PDD Workflow project: [https://jenkins.px.nonprod.athenahealth.com/](https://jenkins.px.nonprod.athenahealth.com/)

- Click on FE PDD Workflow
- Click on "Global Stack Deploy"
- Click on "Build with Parameters"
- Enter the following parameters:
  - EnvironmentType: `DevMainMirror`
  - BranchSpec: `develop`
  - Region: `us-east-1`

### Step 5: Request Webhooks

---

- Go to the Bitbucket help page: [http://go/bitbuckethelp](http://go/bitbuckethelp)
- Click on "Bitbucket Request" and then "Other"
- Fill out the request form, referencing [RTSATADMIN-7666](https://athenajira.athenahealth.com/browse/RTSATADMIN-7666): [https://athenajira.athenahealth.com/browse/RTSATADMIN-7666](https://athenajira.athenahealth.com/browse/RTSATADMIN-7666)

### Additional Resources

---

- Onboarding documentation: [https://bitbucket.athenahealth.com/projects/PX/repos/px-reference-workflow/browse/docs/OnBoarding.md](https://bitbucket.athenahealth.com/projects/PX/repos/px-reference-workflow/browse/docs/OnBoarding.md)
