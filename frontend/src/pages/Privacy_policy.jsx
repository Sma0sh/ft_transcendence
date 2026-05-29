// 5. Third-Party Services X

// 6. Data Storage and Security

// 8. Cookies

import AppLayout from '../components/layout/app/App_layout'

const PrivacyPolicy = ({ user, onLogout }) => {
  return (
  <AppLayout user={user} onLogout={onLogout}>
    <div className="max-w-4xl mx-auto text-gray-300 leading-relaxed">
        <h1 className="text-3xl font-bold text-white mb-2">
          Privacy Policy
        </h1>

        <p className="text-sm font-semibold text-blue-400 mb-6">Last updated March 19, 2026</p>

        <p>
          This Privacy Policy and Data Protection explains, clearly and transparently, how TaskCast
          (hereinafter referred to as "we", "us" or "platform") collects, uses, stores and protects
          the personal data of its users, in strict compliance with Regulation (EU) 2016/679 – General Data Protection Regulation
          (GDPR) and applicable European and national legislation.
        </p>

        {/* <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
          <li>
          </li>
        </ul> */}


        <h2 className="text-lg font-semibold text-white mt-8 mb-2">1. Data Controller</h2>

        <p>
          The data controller for personal data is the entity that operates and manages the TaskCast platform.
          <br></br>
          For any questions related to privacy, data protection or the exercise of your rights as a data subject,
          you may contact us through the means indicated in the Contacts section (8).
        </p>

        <h2 className="text-lg font-semibold text-white mt-8 mb-2">2. Data Collected</h2>

        <p>
          Personal information you disclose to us:
        </p>
          <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
            <li>First Name</li>
            <li>Last Name</li>
            <li>Email</li>
            <li>Password</li>
            <li>Nao sei como o auth do google funfa por isso nao sei o que pega</li>
          </ul>


        <h2 className="text-lg font-semibold text-white mt-8 mb-2">3. How Data Is Collected</h2>

        <p>
          We collect personal information that you voluntarily provide to us when carrying out the following processes.
          <br></br>
          Creating an account:
        </p>
          <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
            <li>Email</li>
            <li>Password</li>
          </ul>
        <p>
          Add and update your profile:
        </p>
          <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
            <li>First Name</li>
            <li>Last Name</li>
          </ul>
        <p>
          Creating an account with google: (nao sei)
        </p>

        <h2 className="text-lg font-semibold text-white mt-8 mb-2">4. Processing and Legal Basis</h2>

        <p>
          Personal data is processed based on the following purposes and legal grounds:
        </p>
          <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
            <li>Contract performance or pre-contractual steps (Art. 6(1)(b) GDPR):</li>
              <ul className="list-disc ml-10 mt-1 space-y-1">
                <li>Account creation and management</li>
                <li>Access to platform features</li>
              </ul>

            <li>Consent (Art. 6(1)(a) GDPR):</li>
              <ul className="list-disc ml-10 mt-1 space-y-1">
                <li>Para addiconar prob precisar para google</li>
              </ul>
          </ul>

        <h2 className="text-lg font-semibold text-white mt-8 mb-2">5. Data Retention and Deletion</h2>

        <p>
          Personal data is retained for a maximum period of ten (10) years after the user's last relevant activity,
          unless a different legal obligation exists.
          <br></br>
          Users have the right to delete all retained personal data by accessing…
        </p>

        <h2 className="text-lg font-semibold text-white mt-8 mb-2">6. Data Subject Rights</h2>

        <p>
          A rever uma coisa antes de comecar e acabar.
        </p>

        <h2 className="text-lg font-semibold text-white mt-8 mb-2">7. Changes to Privacy Policy</h2>

        <p>
          This Policy may be updated periodically to reflect legal, technical or operational changes.
          Any relevant changes will be communicated using the contact details provided in the Contacts section (8).
        </p>

        <h2 className="text-lg font-semibold text-white mt-8 mb-2">8. Contacts</h2>

        <p>
          For any questions related to privacy, data protection or exercise of your rights:
          <br></br>
          Email: suport@ol7.pt
        </p>

      </div>
  </AppLayout>
  )
}
export default PrivacyPolicy
