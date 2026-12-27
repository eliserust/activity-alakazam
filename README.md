# California Victory Tour Spinner

A spinning-wheel activity picker for San Francisco and Truckee / Lake Tahoe.
Plain HTML, CSS and JavaScript. You need only Python 3 and git.

## Run it on your computer

    python3 serve.py

(On Windows, use `py` in place of `python3`.)

## Put it online with GitLab Pages

1. On gitlab.com, choose **New project > Create blank project**. Name it
   `spin-to-win` and **untick "Initialize repository with a README"**.
2. Set up sign-in for git: add an SSH key (https://docs.gitlab.com/user/ssh/),
   or use the HTTPS address with a personal access token as the password.
3. In this folder, run (with your own project address):

       python3 deploy.py git@gitlab.com:YOUR_NAME/spin-to-win.git

4. Wait for the pipeline under **Build > Pipelines** to pass. Your web address
   is under **Deploy > Pages**. GitLab may ask you to verify your account
   before it will run pipelines.
5. To let friends without access see it, check **Settings > General >
   Visibility, project features, permissions > Pages** is set to **Everyone**.

Later, after any change, just run `python3 deploy.py`.

## Make it yours

- **Activities:** edit `public/activities.json`. `label` goes on the wheel
  (20 characters max); `title`, `note` and `points` (a whole number, optional)
  show after the spin.
- **Spin length:** `SPIN_MS` at the top of `public/app.js` (7000 = 7 seconds).
- **Colors:** wheel colors are in `public/app.js`, page colors in `public/style.css`.

Check opening hours, road closures and snow conditions before heading out.
