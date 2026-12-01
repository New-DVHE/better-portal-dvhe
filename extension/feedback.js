/* "Send feedback": the Microsoft Forms link used by the button (Settings → Feedback, the page footer, and Mallow's
   start-up error message). Leave both empty to hide the button.
   - form:    the form's normal share link (https://forms.office.com/… or https://forms.cloud.microsoft/…)
   - prefill: optional "pre-filled" link made in Forms (… → Get pre-filled URL) where three short-answer questions were
              answered VERSION_HERE, BROWSER_HERE and PAGE_HERE. The extension replaces those with the real version,
              browser and page, so testers don't have to type them. Nothing is sent unless the person submits the form. */
window.FS_FEEDBACK = {
  form: 'https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=rrzuiObW9067pEw09MLV4JZGsKWA6VRKqn7CHvvuy6tUNUNRQVpPS0RHTUkwRFRWWlpaRE40MjZTQi4u',
  prefill: 'https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=rrzuiObW9067pEw09MLV4JZGsKWA6VRKqn7CHvvuy6tUNUNRQVpPS0RHTUkwRFRWWlpaRE40MjZTQi4u&r3aa413d0404e4b79bc28130f710a8b2d=VERSION_HERE&rbb1f8bfc332d4a529bc2488b00ee235e=BROWSER_HERE&rd82ea8c1db794daea01e27690b656129=PAGE_HERE'
};
