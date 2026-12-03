/**
 * The site's Impressum and privacy policy, bundled as JSX so it ships inside
 * the single-file build and needs no request to show.
 *
 * Not scenario copy, which is why it is not in `scenario/copy.ts`: none of it
 * is part of the run. The wording is fixed by
 * `docs/dashboard-reflector-legal-page-handoff2.md`, section 5 — change it
 * there first. If hosting ever stops being a bare GitHub Pages project site,
 * "Hosting" below stops being true.
 */

function External({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function LegalText() {
  return (
    <>
      <p className="legal__updated">Last updated: 3 December 2026</p>

      <h3>Impressum</h3>

      <h4>Website operator</h4>
      <p>
        Dr. Lucas Joecks
        <br />
        Helmut-Schmidt-Universität
        <br />
        Holstenhofweg 85
        <br />
        22043 Hamburg
        <br />
        Germany
      </p>

      <h4>Contact</h4>
      <p>
        Email: <a href="mailto:lucas.joecks@hsu-hh.de">lucas.joecks@hsu-hh.de</a>
      </p>
      <p>
        Dashboard Reflector is a free, non-commercial educational project without
        advertising.
      </p>

      <h4>Copyright and licence</h4>
      <p>
        Dashboard Reflector is licensed under{" "}
        <External href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
          Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC
          BY-NC-SA 4.0)
        </External>
        .
      </p>
      <p>
        The licence covers only the website operator's own content and code.
        Third-party components are not covered and remain under their own licences,
        in particular:
      </p>
      <ul>
        <li>
          React (react, react-dom, scheduler): MIT License, Copyright (c) Facebook,
          Inc. and its affiliates
        </li>
        <li>
          Archivo typeface: SIL Open Font License 1.1, Copyright 2020 The Archivo
          Project Authors
        </li>
      </ul>

      <h3>Use of AI tools</h3>
      <p>
        Dashboard Reflector was developed with the assistance of the AI coding tools
        Claude Code (Anthropic) and Mistral Vibe (Mistral AI). Responsibility for the
        content lies with the website operator. The game itself does not use any AI
        services.
      </p>

      <h3>Privacy Policy</h3>

      <h4>1. Controller</h4>
      <p>
        The controller within the meaning of the General Data Protection Regulation
        (GDPR) is the website operator named in the Impressum above.
      </p>

      <h4>2. Use of the game</h4>
      <p>
        The game runs entirely in your browser. Choices, settings and progress are
        processed only in your browser's working memory. They are not transmitted to
        the website operator or to third parties and are deleted when the page is
        reloaded or closed.
      </p>
      <p>
        This website does not use cookies, local storage or comparable technologies.
        It does not use analytics, advertising or tracking tools. Fonts and program
        code are part of the website files; no content is loaded from third-party
        servers.
      </p>
      <p>
        All student data shown in the game are fictional. Buttons that simulate
        sending messages do not contact anyone.
      </p>

      <h4>3. Hosting</h4>
      <p>
        This website is hosted on GitHub Pages, a service of GitHub, Inc., 88 Colin
        P. Kelly Jr. Street, San Francisco, CA 94107, USA ("GitHub"). When the
        website is accessed, GitHub processes technical access data, in particular
        the IP address, to deliver the website. GitHub also logs IP addresses for
        security purposes. These log data are not available to the website operator
        and do not contain any choices made in the game.
      </p>
      <p>
        Legal basis: Art. 6(1)(f) GDPR (legitimate interest in providing the website
        reliably and securely). GitHub also processes data in the USA, under the
        EU–US Data Privacy Framework (adequacy decision of the European Commission,
        Art. 45 GDPR). Details, including storage periods:{" "}
        <External href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
          GitHub Privacy Statement
        </External>
        .
      </p>

      <h4>4. Contact by email</h4>
      <p>
        If you contact the website operator by email, your email address, your
        message and any other personal data you provide are processed to handle your
        enquiry. The legal basis is Art. 6(1)(f) GDPR; the legitimate interest lies
        in answering enquiries. Providing these data is voluntary. The data are
        deleted once they are no longer required for handling the enquiry, unless
        statutory retention obligations apply.
      </p>

      <h4>5. Your rights</h4>
      <p>
        Within the scope of the applicable legal provisions, you have the right to
        access your personal data (Art. 15 GDPR), to rectification (Art. 16 GDPR), to
        erasure (Art. 17 GDPR), to restriction of processing (Art. 18 GDPR) and to
        data portability (Art. 20 GDPR). Requests can be sent to the website operator
        using the contact details above.
      </p>
      <p>
        <strong>Right to object (Art. 21 GDPR):</strong> Where processing is based on
        Art. 6(1)(f) GDPR, you have the right to object at any time, on grounds
        relating to your particular situation. The website operator will then no
        longer process the data concerned, unless there are compelling legitimate
        grounds for the processing that override your interests, rights and
        freedoms, or the processing serves the establishment, exercise or defence of
        legal claims.
      </p>
      <p>
        <strong>Right to lodge a complaint (Art. 77 GDPR):</strong> You have the
        right to lodge a complaint with a data protection supervisory authority, in
        particular in the EU member state of your habitual residence or place of
        work.
      </p>
    </>
  );
}
