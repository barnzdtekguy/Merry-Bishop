# Salem Christmas letter · 2026

The main page at `/` is for the congregation. The editor at `/bishop` is for Bishop Enobong Etteh or his authorised administrator. Use the same site domain for both.

## Set up Vercel once

1. Unzip the project and open the folder containing this file in VS Code. Keep `api`, `lib`, `public` and the package files together. Uploading only `public` leaves the editor disconnected.
2. In your terminal, run `npx vercel link` to link this folder to the intended Vercel project. If you already share a Vercel card link, choose that existing project to retain its domain. A Git import of this entire folder works too. Choose **Other** for the framework. The included configuration uses `public` for the web files and a Vercel Function for the letter. No custom build command is needed.
3. In the Vercel project dashboard, open **Storage** and create or connect a **private** Vercel Blob store. Connect it to Production. Confirm that Vercel supplies `BLOB_STORE_ID` with its managed identity or enable `BLOB_READ_WRITE_TOKEN` on the connection. Keep all storage credentials on the server. Use a separate store for testing so a test publication cannot replace the production greeting.
4. Open **Settings → Environment Variables**. Add `BISHOP_EDITOR_PASSWORD` for Production and choose a unique password of 20 or more characters. A long random value made of letters and numbers works well. Keep it out of the code, chat and public link. Give it only to the authorised editor via a private password manager.
5. From the project root, run `npx vercel deploy --prod` or redeploy the connected Git project. Environment changes need a fresh deployment.
6. Visit the production domain with `/bishop` appended. Sign in, make a small change and choose **Save draft**. Open the main page in a separate, signed-out browser and confirm it still shows the published version. Preview and publish the intended greeting, then refresh the main page and check **Save card**. Share only the main page with the congregation.

The initial greeting is in `public/letter.js`. The Vercel project and the private design preview have separate storage. If you wrote the final message in the private preview, copy the words into the Vercel editor before distributing the public link. Check both restored portraits and the wording with Bishop before distribution.

## Writing on a phone

- Use **Write** to edit the greeting, body, verse, reference, closing and signature. The body accepts up to 2,000 characters. Leave a blank line between paragraphs.
- Use **Preview** to review the text. A desktop shows the preview beside the fields.
- **Save draft** keeps a private working copy. Save before leaving the page. Reopening the editor loads the last saved draft.
- **Restore published letter** discards the draft after confirmation. There is no history of older published versions.
- **Publish letter** asks for confirmation and updates the main page for new visits and refreshes. Text changes require no redeployment.
- **Lock editor** signs out by reloading the page. The password is held in memory during editing. Use HTTPS. The small per-instance login throttle is not a global rate limit.

## Notes for the developer

Use Node.js 22 or newer. Run `npm ci` and `npm test` to verify the draft, publish, conflict and password flows using simulated storage. For local work use `npx vercel dev` with a dedicated development Blob connection and editor password. Opening the HTML as a local file will not start the API.

The function stores one JSON record at `salem/christmas-2026.json`. Every reader request receives the published fields only. If the store has never been configured, readers see the included greeting and editor writes are disabled. If the service becomes unavailable, the reader displays a notice with the original greeting. A version check rejects out-of-date changes. Keep a copy of your text before reloading after a conflict.

The music requests autoplay and starts on the first tap when the browser requires it. Visitors can pause it. The downloaded JPEG is composed in the browser from the published letter and cover portrait. The second photo appears below the web letter.

[Vercel Blob setup](https://vercel.com/docs/vercel-blob/using-blob-sdk) · [Environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables) · [Vercel CLI](https://vercel.com/docs/projects/deploy-from-cli)
