export function Legal({ privacy }: { privacy: boolean }) {
  return (
    <main className="page">
      <small>DRAFT FOR TEAM REVIEW</small>
      <h1>{privacy ? "Privacy policy" : "Terms of service"}</h1>
      {privacy ? (
        <>
          <p>
            We store your email, hashed password, profile, projects,
            manufacturing progress and uploads. A session cookie keeps you
            signed in. The built-in assistant processes your prompt on our
            server.
          </p>
          <p>
            Publishing shares the product name, photos, pattern, story and
            profile fields you select. Anyone with the link can copy the
            pattern. Remove personal details from photos and stories before
            publishing.
          </p>
          <p>
            Request IDs and account IDs help us investigate failures. When
            configured, Sentry receives error reports. To request deletion,
            contact the Naseej team through your programme organiser with the
            account email.
          </p>
        </>
      ) : (
        <>
          <p>
            Only upload material you have permission to use. Publishing lets
            visitors reuse the design. Keep your password private and respect
            other makers’ work.
          </p>
          <p>
            Yarn quantities are estimates. Check your loom and sample before
            committing materials. Maker confirmation and QR labels do not
            certify authenticity.
          </p>
        </>
      )}
      <a href="/">Return to Naseej</a>
    </main>
  );
}
