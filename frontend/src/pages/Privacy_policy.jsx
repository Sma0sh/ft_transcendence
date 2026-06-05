import AppLayout from '../components/layout/app/App_layout'
import './styles/Terms_Policy.css'

const PrivacyPolicy = ({ user, onLogout }) => {
  return (
  <AppLayout user={user} onLogout={onLogout}>
    <div className="max-w-4xl mx-auto text-gray-300 leading-relaxed text-justify">
        <h1 className="text-3xl font-bold text-white mb-2">
          Privacy Policy
        </h1>

        <p className="text-sm font-semibold text-blue-400 mb-6">Last updated June 1, 2026</p>

        <p>
          This Privacy Policy and Data Protection explains, clearly and transparently, how TaskCast
          (hereinafter referred to as "we", "us" or "platform") collects, uses, stores and protects
          the personal data of its users, in strict compliance with Regulation (EU) 2016/679 – General Data Protection Regulation
          (GDPR) and applicable European and national legislation.
        </p>

        <div className="policy-sections mt-8 space-y-8">

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Data Controller</h2>
            <p>
              The data controller for personal data is the entity that operates and manages the TaskCast platform.
              <br />
              For any questions related to privacy, data protection or the exercise of your rights as a data subject,
              you may contact us through the means indicated in the Contacts section.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Data Collected</h2>
            <p>Personal information you disclose to us:</p>
            <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
              <li>First Name</li>
              <li>Last Name</li>
              <li>Email</li>
              <li>Password</li>
              <li>Google Account display name, email address, and profile picture (when signing in with Google)</li>
            </ul>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">How Data Is Collected</h2>
            <p>
              We collect personal information that you voluntarily provide to us when carrying out the following processes.
              <br />
              Creating an account:
            </p>
            <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
              <li>Email</li>
              <li>Password</li>
            </ul>
            <p>Add and update your profile:</p>
            <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
              <li>First Name</li>
              <li>Last Name</li>
              <li>Profile picture</li>
            </ul>
            <p>Creating an account with Google:</p>
            <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
              <li>Email address</li>
              <li>First Name</li>
              <li>Last Name</li>
              <li>Profile picture URL (provided by Google)</li>
            </ul>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Processing and Legal Basis</h2>
            <p>Personal data is processed based on the following purposes and legal grounds:</p>
            <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
              <li>Contract performance or pre-contractual steps (Art. 6(1)(b) GDPR):</li>
              <ul className="list-disc ml-10 mt-1 space-y-1">
                <li>Account creation and management</li>
                <li>Access to platform features</li>
              </ul>
              <li>Consent (Art. 6(1)(a) GDPR):</li>
              <ul className="list-disc ml-10 mt-1 space-y-1">
                <li>
                  Consent can be withdrawn at any time by contacting our Data Protection Officer at{' '}
                  <a href="mailto:kulahmed37@gmail.com" className="text-blue-400 underline">kulahmed37@gmail.com</a>.
                  Withdrawal does not affect the lawfulness of processing carried out prior to withdrawal (Art. 7(3) GDPR).
                </li>
              </ul>
            </ul>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Third-Party Services</h2>
            <p>
              We may share or allow access to personal data by third-party service providers where necessary to operate the platform.
              These providers act as data processors under GDPR Art. 28 and are contractually bound to process data only on our instructions.
            </p>
            <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
              <li>
                <strong>Google LLC</strong> — identity data (name, email, profile picture) is received from Google when you
                use Google Sign-In. Google's processing is governed by Google's own Privacy Policy.
              </li>
              <li>
                <strong>Email service provider</strong> — used to send transactional communications (e.g., support replies).
                Only your email address is shared for this purpose.
              </li>
            </ul>
            <p>No personal data is sold or disclosed to third parties for advertising or marketing purposes.</p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Data Storage and Security</h2>
            <p>
              All personal data is stored on servers located within the European Economic Area (EEA).
              No data is transferred to third countries outside the EEA.
            </p>
            <p className="mt-2">
              We implement appropriate technical and organisational security measures in accordance with GDPR Art. 32, including:
            </p>
            <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
              <li>Encrypted communications (HTTPS/TLS)</li>
              <li>Hashed and salted password storage</li>
              <li>Token-based authentication (JWT)</li>
              <li>Access controls limiting data access to authorised personnel only</li>
            </ul>
            <p>
              In the event of a personal data breach likely to result in a risk to your rights and freedoms,
              we will notify the CNPD within 72 hours and affected users without undue delay,
              as required by GDPR Art. 33–34.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Cookies</h2>
            <p>
              This platform uses cookies solely to ensure the technical functioning of the service,
              in accordance with the ePrivacy Directive (2002/58/EC) as implemented in Portugal
              by Lei n.º 41/2004 (amended by Lei n.º 46/2012).
            </p>
            <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
              <li>
                <strong>Authentication cookies</strong> — used to maintain your session and keep you logged in.
                These are strictly necessary and do not require consent.
              </li>
            </ul>
            <p>
              We do not use analytics, tracking, or advertising cookies. No cookie consent banner is displayed
              because all cookies in use are strictly necessary for the operation of the service.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Data Retention and Deletion</h2>
            <p>
              Personal data is retained for a maximum period of ten (10) years after the user's last relevant activity,
              unless a different legal obligation exists.
              <br />
              Users have the right to delete all retained personal data by accessing…
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Data Subject Rights</h2>
            <p>
              Under the GDPR and applicable national legislation, you have the following rights regarding your personal data:
            </p>
            <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
              <li><strong>Right of access</strong> — you may request a copy of the personal data we hold about you (Art. 15 GDPR).</li>
              <li><strong>Right to rectification</strong> — you may request correction of inaccurate or incomplete data (Art. 16 GDPR).</li>
              <li><strong>Right to erasure</strong> — you may request deletion of your personal data where there is no overriding legal basis for its retention (Art. 17 GDPR).</li>
              <li><strong>Right to restriction of processing</strong> — you may request that we limit how we process your data in certain circumstances (Art. 18 GDPR).</li>
              <li><strong>Right to data portability</strong> — you may request your data in a structured, machine-readable format (Art. 20 GDPR).</li>
              <li><strong>Right to object</strong> — you may object to processing based on legitimate interests (Art. 21 GDPR).</li>
              <li><strong>Right to withdraw consent</strong> — where processing is based on consent, you may withdraw it at any time without affecting the lawfulness of prior processing (Art. 7(3) GDPR).</li>
            </ul>
            <p>
              To exercise any of these rights, contact our Data Protection Officer at{' '}
              <a href="mailto:kulahmed37@gmail.com" className="text-blue-400 underline">kulahmed37@gmail.com</a>.
              We will respond within 30 days as required by Art. 12 GDPR.
              You also have the right to lodge a complaint with the Portuguese data protection authority,
              the <strong>CNPD</strong> (Comissão Nacional de Proteção de Dados), at{' '}
              <a href="https://www.cnpd.pt" className="text-blue-400 underline" target="_blank" rel="noreferrer">www.cnpd.pt</a>.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Changes to Privacy Policy</h2>
            <p>
              This Policy may be updated periodically to reflect legal, technical or operational changes.
              Any relevant changes will be communicated using the contact details provided in the Contacts section.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Contacts</h2>
            <p>
              For any questions related to privacy, data protection or exercise of your rights:
              <br />
              Email: <a href="mailto:kulahmed37@gmail.com" className="text-blue-400 underline">kulahmed37@gmail.com</a>
            </p>
          </div>

        </div>

      </div>
  </AppLayout>
  )
}
export default PrivacyPolicy
