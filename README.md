# WINLEAP

WINLEAP is an  community site built with the Next.js App Router, React, JavaScript, and plain CSS. The homepage is in `app/page.js`, shared styles are in `app/globals.css`, and reusable sections and controls are in `app/components/`.

## Project handbook

Start with [`doc/README.md`](doc/README.md), pick a task in [`doc/TODO.md`](doc/TODO.md), or follow the [Firebase admin setup](doc/firebase-admin.md) for `/admin`.

## Run the website locally

Use the Node.js version in `.node-version`. If Node.js was installed in the workspace's `.node/` directory, add it to your shell's `PATH` first. From the project root:

```sh
if [ -x .node/bin/node ]; then export PATH="$PWD/.node/bin:$PATH"; fi
npm ci
npm run dev
```

Open http://localhost:3000. For a production build, run `npm run build` and then `npm start`. No environment variables are required for the community homepage.

## Update community content

- The preview loads 12 sample events, 12 sample recaps, 12 sample newsletter issues, six fictional invitee profiles, and four unlinked social listings. Edit the fixtures in `app/data/preview.js` or replace their references in `app/data/community.js` before publishing.
- Edit `app/data/community.js` to change industries, meet formats, event cards, past recaps, newsletter issues, and the proposed first-year roadmap. Use industry IDs from `industries` on each card so it appears under the right filters.
- Replace sample cards with confirmed content and remove `sample: true`. Update each group's intro at the same time so it reflects what’s live. Cards can have a display `date` and a verified `url` with a descriptive `linkText` such as “Register for the workshop” or “Read the issue”.
- Put approved meeting photos in `public/meetings/` and set an entry’s `image` to `{ src: '/meetings/your-photo.jpg', alt: 'A meaningful description of the photo' }`. The current card illustrations are not event photos. Publish identifiable photos and invitee names only with permission.
- Add confirmed `{ label, url }` entries to `socialLinks` and approved `{ name, role }` entries to `honourees`. The 2D homepage illustration is drawn inline in `app/components/CommunityArt.js`.
- Public content is still managed in the repository. `/admin` provides Firebase Google sign-in for approved admins, not a content editor. Signup, mailing-list delivery, event registration, membership payments, and a mascot are not included.

## Guess the Number Game

The original game remains a standalone page. Open `index.html` directly in a browser to play it.

This is a simple "Guess the Number" game implemented in HTML, CSS, and JavaScript.
Game Description

The player is prompted to guess a number between 1 and 100. The JavaScript code generates a random number between 1 and 100, and then compares the player's guess with the random number. The player is given feedback on whether their guess is too low or too high, and the number of attempts is displayed. If the player guesses the correct number, a congratulatory message is displayed and the input and button are disabled.
Technologies Used

    HTML
    CSS
    JavaScript

How to Play

    Open the index.html file in a web browser.
    Enter a number between 1 and 100 in the input field.
    Click the "Guess" button to submit your guess.
    The game will provide feedback on whether your guess is too low or too high.
    Keep guessing until you find the correct number.
    Once you guess the correct number, a congratulatory message will be displayed.

Project Structure

    index.html: The main HTML file that contains the game interface.
    styles.css: The CSS file that styles the game interface.
    script.js: The JavaScript file that handles the game logic.

Development

If you want to modify or enhance the game, you can follow these steps:

    Make changes to the HTML, CSS, or JavaScript files as needed.
    Test the game in a web browser to see the changes.


************************************
Fun Codin Challenge
************************************

    Add a feature to limit the number of attempts (e.g., 10 attempts allowed).
    Add a timer to see how long it takes the user to guess the number.
    Implement difficulty levels (easy, medium, hard) with different number ranges.
    Keep a record of high scores or best times.
