# Online Kosamba community board

## What will be built
- Refresh the homepage presentation while preserving the breakfast menu, basket, and WhatsApp checkout.
- Add a public notice board on the homepage where visitors can post short text and like posts.
- Add post removal to the existing password-protected manager screen.
- Store posts and likes in Lovable Cloud with public reading, constrained public contributions, and manager-only post deletion.

## Technical details
- Add a posts table and a separate likes table with a unique like per browser-generated visitor ID and post; use database rules and a trigger for reliable like totals.
- Read and create posts/likes through the existing public browser access pattern; use the encrypted manager session and server-side privileged access only for deletion.
- Validate text in the browser and database; test post creation, likes, and manager authorization, then verify the live preview on mobile and desktop.
