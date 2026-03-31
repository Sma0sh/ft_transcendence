// 5. Third-Party Services X

// 6. Data Storage and Security

// 8. Cookies

import './styles/Terms_Policy.css'
import Footer from '../components/layout/Footer.jsx'

const PrivacyPolicy = () => {
  return (
  <>
    <div className="page">
      <div className="container">
        <h1 className="title">
          <span className="titleHighlight">PRIVACY POLICY</span>
        </h1>

        <p className="updated">Last updated March 19, 2026</p>
        <br></br>

        <p>
          This Privacy Policy and Data Protection explains, clearly and transparently, how OL'7
          (hereinafter referred to as "we", "us" or "platform") collects, uses, stores and protects 
          the personal data of its users, in strict compliance with Regulation (EU) 2016/679 – General Data Protection Regulation 
          (GDPR) and applicable European and national legislation.
        </p>

        {/* <ul className="list">
          <li>
          </li>
        </ul> */}

        
        <h2 className="sectionTitle">1. Data Controller</h2>

        <p>
          The data controller for personal data is the entity that operates and manages the OL'7 platform.
          <br></br>
          For any questions related to privacy, data protection or the exercise of your rights as a data subject, 
          you may contact us through the means indicated in the Contacts section (8).
        </p>

        <br></br>
        <h2 className="sectionTitle">2. Data Collected</h2>

        <p>
          Personal information you disclose to us:
        </p>
          <ul className="list">
            <li>First Name</li>
            <li>Last Name</li>
            <li>Email</li>
            <li>Password</li>
            <li>Nao sei como o auth do google funfa por isso nao sei o que pega</li>
          </ul>
          

        <br></br>
        <h2 className="sectionTitle">3. How Data Is Collected</h2>

        <p>
          We collect personal information that you voluntarily provide to us when carrying out the following processes.
          <br></br>
          Creating an account:
        </p>
          <ul className="list">
            <li>Email</li>
            <li>Password</li>
          </ul>
        <p>
          Add and update your profile:
        </p>
          <ul className="list">
            <li>First Name</li>
            <li>Last Name</li>
          </ul>
        <p>
          Creating an account with google: (nao sei)
        </p>

        <br></br>
        <h2 className="sectionTitle">4. Processing and Legal Basis</h2>

        <p>
          Personal data is processed based on the following purposes and legal grounds:
        </p>
          <ul className="list">
            <li>Contract performance or pre-contractual steps (Art. 6(1)(b) GDPR):</li>
              <ul className="list">
                <li>Account creation and management</li>
                <li>Access to platform features</li>
              </ul>
            
            <br></br>

            <li>Consent (Art. 6(1)(a) GDPR):</li>
              <ul className="list">
                <li>Para addiconar prob precisar para google</li>
              </ul>
          </ul>

        <br></br>
        <h2 className="sectionTitle">5. Data Retention and Deletion</h2>

        <p>
          Personal data is retained for a maximum period of ten (10) years after the user's last relevant activity, 
          unless a different legal obligation exists.
          <br></br>
          Users have the right to delete all retained personal data by accessing…
        </p>

        <br></br>
        <h2 className="sectionTitle">6. Data Subject Rights</h2>

        <p>
          A rever uma coisa antes de comecar e acabar.
        </p>

        <br></br>
        <h2 className="sectionTitle">7. Changes to Privacy Policy</h2>

        <p>
          This Policy may be updated periodically to reflect legal, technical or operational changes. 
          Any relevant changes will be communicated using the contact details provided in the Contacts section (8).
        </p>

        <br></br>
        <h2 className="sectionTitle">8. Contacts</h2>

        <p>
          For any questions related to privacy, data protection or exercise of your rights:
          <br></br>
          Email: suport@ol7.pt
        </p>

      </div>
    </div>
  <Footer />
  </>
  )
}
export default PrivacyPolicy;