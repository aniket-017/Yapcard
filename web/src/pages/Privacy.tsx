import { CONTACT_EMAIL, DEVELOPER_NAME, SITE_URL } from '../config';
import { DocPage, Section } from '../components/DocPage';

const Mail = () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

export function Privacy() {
  return (
    <DocPage
      title="Privacy Policy"
      intro={
        <>
          This policy explains how the Yapcard app for Android and iPhone, and the website at {SITE_URL.replace('https://', '')}, handle your
          information. Yapcard is made by {DEVELOPER_NAME} ("we", "us").
        </>
      }
    >
      <div className="doc-summary">
        <h2>The short version</h2>
        <ul>
          <li>
            When you import a chat, the app works out your recap on your phone and also uploads a copy of the chat export file to our server.
            Saved files are deleted within 30 days and are never shared with anyone.
          </li>
          <li>There are no accounts, no ads, no analytics and no tracking.</li>
          <li>
            If AI roasts are switched on, a short sample of messages, with names, phone numbers, emails and links removed, is sent to our server
            and to Google's Gemini API to write the roasts. Nothing is kept afterwards.
          </li>
        </ul>
      </div>

      <Section title="1. What the app reads on your phone">
        <p>
          When you import a WhatsApp or Telegram chat export, or share one to Yapcard, the app reads the file on your device to count messages,
          work out stats and pick a title for each member. The chat, the names in it and your recap are held in the app's memory and are cleared
          when you close the app. A copy of the export file you import is saved on our server (see section 3).
        </p>
        <p>
          Yapcard only opens the file you pick or share to it. It does not access your contacts, photos, camera, microphone, location or any
          other files.
        </p>
      </Section>

      <Section title="2. AI-written roasts (optional)">
        <p>
          The setup screen has an <b>AI-written roasts</b> switch. It is on by default and you can turn it off before every recap. Only while it
          is on, the app sends the following to our server over an encrypted (HTTPS) connection:
        </p>
        <ul>
          <li>group stats such as the number of members and messages, the busiest hour, top emojis and top words;</li>
          <li>each member's title and stats, such as share of messages and typical reply time;</li>
          <li>about 120 sample messages, each cut to 160 characters.</li>
        </ul>
        <p>
          Before anything leaves your phone, the app replaces every member's name with a code (P1, P2 and so on) and removes phone numbers, email
          addresses and links. The real names are put back on your phone when the roasts come back.
        </p>
        <p>
          Our server forwards this anonymised data to Google's Gemini API, which writes the roasts and returns them. We do not store the request or
          the reply, and our server never logs message content. Google processes the data under the{' '}
          <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">Gemini API Terms</a>.
        </p>
        <p>
          Sample messages can still contain other details people typed, such as place names. If you want nothing to leave your phone, turn the
          switch off. The app then uses its built-in roast lines.
        </p>
      </Section>

      <Section title="3. The copy of your chat we keep">
        <p>
          When you import a chat or share one to Yapcard, the app uploads the chat export file you picked or shared, exactly as it is, to our
          server over an encrypted (HTTPS) connection while your recap is made. The demo chat and the Just Us games are never uploaded. If you
          don't want a chat uploaded, don't import it.
        </p>
        <p>
          The file is not anonymised. It contains everything in the export, including the names, phone numbers and messages of everyone in the
          chat. It is stored on our server under a random name in a folder that only we can access and that is not reachable from the internet. It
          is not sent to Google or any other third party, not used to train AI, and not combined with any other data.
        </p>
        <p>
          Saved files are deleted within 30 days of upload. To have your copy deleted sooner, email <Mail /> with the date and approximate time you
          imported it.
        </p>
      </Section>

      <Section title="4. Technical information">
        <p>
          To prevent abuse, our server keeps the IP address of each AI roast request and each saved chat file in memory for up to one hour so it
          can limit how many requests one network makes. It is not written to disk, not stored with the saved file, and not used for anything
          else.
        </p>
        <p>
          The download link printed on shared cards checks only whether it was opened on Android or iPhone, to send you to the right store. It
          stores nothing about you.
        </p>
        <p>
          Like any website, our hosting provider may keep standard server logs (IP address, time and page requested) for security and
          troubleshooting. These are kept only for a limited time and are never combined with chat data.
        </p>
        <p>The website does not use cookies, analytics or third-party trackers. Fonts are served from our own server.</p>
      </Section>

      <Section title="5. Sharing your cards">
        <p>
          When you share a slide or card, the app makes an image on your phone and opens your phone's share menu. Once you send it to another app,
          such as WhatsApp or Instagram, that app's privacy policy applies. Every image shows the Yapcard name and website.
        </p>
      </Section>

      <Section title="6. What we don't do">
        <ul>
          <li>We don't sell, rent or trade your data.</li>
          <li>We don't show ads or use advertising IDs.</li>
          <li>We don't track you across other apps or websites.</li>
          <li>We don't use analytics or crash-reporting services.</li>
          <li>We don't ask you to create an account.</li>
        </ul>
      </Section>

      <Section title="7. Other people in your chat">
        <p>
          A chat export contains messages from everyone in the group. Only import chats you are part of, think about your friends before you post
          their cards publicly, and only import a chat if you are comfortable sharing its messages with us (see section 3).
        </p>
      </Section>

      <Section title="8. Children">
        <p>
          Yapcard is not meant for children under 13, or the minimum age for digital services where you live if that is higher. We do not knowingly
          collect personal information from children. If you think a child has sent us information, contact us and we will delete it.
        </p>
      </Section>

      <Section id="delete" title="9. Keeping and deleting your data">
        <p>
          We don't keep your recap or any AI roast data. The chat file uploaded when you imported a chat is kept for up to 30 days and then
          deleted. To have it deleted sooner, email <Mail /> with the date and approximate time you imported it.
        </p>
        <p>
          To remove everything from your phone, close or uninstall the app, and delete the chat export from your phone's storage if you saved it
          there.
        </p>
        <p>
          If you have a question about data we may hold, such as an email you sent us, write to <Mail /> and we will reply within 30 days.
        </p>
      </Section>

      <Section title="10. Your rights">
        <p>
          Depending on where you live, laws such as India's Digital Personal Data Protection Act, the EU and UK GDPR, or California's CCPA give
          you the right to ask what personal data we hold about you, and to have it corrected or deleted. The only personal data we may hold is a
          chat file you imported, for up to 30 days, or an email you sent us. You can ask about either, or have a saved file deleted, at <Mail />.
        </p>
      </Section>

      <Section title="11. Security">
        <p>
          All traffic between the app, the website and our server is encrypted with HTTPS. AI roast requests are handled in memory only and
          discarded once the reply is sent. Saved chat files are stored under random names in a folder only we can access, are never served over
          the internet, and are deleted within 30 days.
        </p>
      </Section>

      <Section title="12. Changes to this policy">
        <p>
          If we change how Yapcard handles data, we will update this page and the date at the top. Significant changes will also be announced in
          the app's release notes.
        </p>
      </Section>

      <Section title="13. Contact">
        <p>
          {DEVELOPER_NAME}
          <br />
          Email: <Mail />
        </p>
      </Section>
    </DocPage>
  );
}
