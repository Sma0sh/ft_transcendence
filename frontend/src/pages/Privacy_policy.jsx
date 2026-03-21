// 5. Third-Party Services X

// 6. Data Storage and Security

// 8. Cookies


import React from "react";

const PrivacyPolicy = () => {
  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>
          <span style={styles.titleHighlight}>PRIVACY POLICY</span>
        </h1>

        <p style={styles.updated}>Last updated March 19, 2026</p>
        <br></br>

        <p>
          This Privacy Policy and Data Protection explains, clearly and transparently, how OL'7
          (hereinafter referred to as "we", "us" or "platform") collects, uses, stores and protects 
          the personal data of its users, in strict compliance with Regulation (EU) 2016/679 – General Data Protection Regulation 
          (GDPR) and applicable European and national legislation.
        </p>

        {/* <ul style={styles.list}>
          <li>
          </li>
        </ul> */}

        <h2 style={styles.sectionTitle}>1. Data Controller</h2>
        <p>
          The data controller for personal data is the entity that operates and manages the OL'7 platform.
          <br></br>
          For any questions related to privacy, data protection or the exercise of your rights as a data subject, 
          you may contact us through the means indicated in the Contacts section (8).
        </p>

        <h2 style={styles.sectionTitle}>2. Data Collected</h2>
        <p>
          Personal information you disclose to us:

          <ul style={styles.list}>
            <li>First Name</li>
            <li>Last Name</li>
            <li>Email</li>
            <li>Password</li>
            <li>Nao sei como o auth do google funfa por isso nao sei o que pega</li>
          </ul>
          
        </p>

        <h2 style={styles.sectionTitle}>3. How Data Is Collected</h2>
        <p>
          We collect personal information that you voluntarily provide to us when carrying out the following processes.
          <br></br>
          Creating an account:
          <ul style={styles.list}>
            <li>Email</li>
            <li>Password</li>
          </ul>
          Add and update your profile:
          <ul style={styles.list}>
            <li>First Name</li>
            <li>Last Name</li>
          </ul>
          Creating an account with google: (nao sei)
        </p>

        <h2 style={styles.sectionTitle}>4. Processing and Legal Basis</h2>
        <p>
          Personal data is processed based on the following purposes and legal grounds:
          <ul style={styles.list}>
            <li>Contract performance or pre-contractual steps (Art. 6(1)(b) GDPR):</li>
              <ul>
                <li>Account creation and management</li>
                <li>Access to platform features</li>
              </ul>
            
            <br></br>

            <li>Consent (Art. 6(1)(a) GDPR):</li>
              <ul>
                <li>Para addiconar prob precisar para google</li>
              </ul>
          </ul>
        </p>

        <h2 style={styles.sectionTitle}>5. Data Retention and Deletion</h2>
        <p>
          Personal data is retained for a maximum period of ten (10) years after the user's last relevant activity, 
          unless a different legal obligation exists.
          <br></br>
          Users have the right to delete all retained personal data by accessing…
        </p>

        <h2 style={styles.sectionTitle}>6. Data Subject Rights</h2>
        A rever uma coisa antes de comecar e acabar.

        <h2 style={styles.sectionTitle}>7. Changes to Privacy Policy</h2>
        <p>
          This Policy may be updated periodically to reflect legal, technical or operational changes. 
          Any relevant changes will be communicated using the contact details provided in the Contacts section (8).
        </p>

        <h2 style={styles.sectionTitle}>8. Contacts</h2>
        <p>
          For any questions related to privacy, data protection or exercise of your rights:
          <br></br>
          Email: suport@ol7.pt
        </p>

      </div>
    </div>
  );
};

const styles = {
  page: {
    backgroundColor: "#ffffff",
    padding: "40px 20px",
    textAlign: "left", 
  },
  container: {
    margin: "0", 
    fontFamily: "Arial, sans-serif",
    color: "#333",
    lineHeight: "1.6",
    textAlign: "left",
    width: '1000px',
  },
  title: {
    marginBottom: "10px",
    textAlign: "left", 
  },
  titleHighlight: {
    color: "#000",
    fontSize: "30px",
    fontWeight: "bold",
  },
  updated: {
    fontSize: "14px",
    fontWeight: "bold",
    color: "#2f5fb3",
    marginBottom: "20px",
    textAlign: "left", 
  },
  list: {
    marginLeft: "20px",
    marginBottom: "20px",
    textAlign: "left", 
  },
  sectionTitle: {
    marginTop: "30px",
    fontSize: "18px",
    fontWeight: "bold",
    textAlign: "left", 
  },
};

export default PrivacyPolicy;