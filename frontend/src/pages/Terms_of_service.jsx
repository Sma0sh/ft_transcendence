// To consider to put as a TermsService
// 1.PROHIBITED ACTIVITIES
// 2.THIRD-PARTY WEBSITES AND CONTENT
// 3.USER DATA
// 4.Intellectual Property
// 5.Data Processing


import React from "react";

const TermsService = () => {
  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>
          <span style={styles.titleHighlight}>TERMS OF SERVICE</span>
        </h1>

        <p style={styles.updated}>Last updated March 19, 2026</p>
        <br></br>

        <p>
          We are OL'7 doing business as OL'7 (“OL'7,” “we,” “us,” or “our”).<br></br>
          We operate the website https://name.pt (the “Website”) through which we provide you our services, 
          (collectively, the “Services” which include the provision and use of the Website).<br></br>
          You may contact us through the means indicated in the Contacts Us section (?).<br></br>
          <br></br>
          These Terms of Use constitute a legally binding agreement made between you, whether personally or on behalf of an entity (“you”) and 
          concerning your access to and use of the Website and the Services. You agree that by accessing the Services, you have read, understood, 
          and agree to be bound by all of these Terms of Use. IF YOU DO NOT AGREE WITH ALL OF THESE TERMS OF USE, THEN YOU ARE EXPRESSLY PROHIBITED 
          FROM USING THE SERVICES AND YOU MUST DISCONTINUE USE IMMEDIATELY.<br></br>
          <br></br>
          Supplemental terms and conditions or documents that may be posted on the Website from time to time are hereby expressly incorporated herein 
          by reference. We reserve the right, in OL'7’s sole discretion, to make changes or modifications to these Terms of Use from time to time. 
          We will alert you about any changes by updating the “Last updated” date of these Terms of Use, and you waive any right to receive 
          specific notice of each such change. It is your responsibility to periodically review these Terms of Use to stay informed as each 
          time you access the Services, you will be subject to, and will be deemed to have been made aware of and to have accepted, the then 
          applicable Terms of Use.<br></br>
          <br></br>
          The Services are intended for business users who are at least 18 years old. 
          Persons under the age of 18 are not permitted to use or register for the Services.
        </p>

        {/* <ul style={styles.list}>
          <li>
          </li>
        </ul> */}

        <h2 style={styles.sectionTitle}>1. Our Website and Services</h2>
        <p>
          tofill
        </p>

        <h2 style={styles.sectionTitle}>2. User Representations</h2>
        <p>
          By using the Services, you represent and warrant that: (1) all registration information you submit will be true, accurate, current, and 
          complete; (2) you will maintain the accuracy of such information and promptly update such registration information as necessary; (3) 
          you have the legal capacity and you agree to comply with these Terms of Use; (4) you are not a minor in the jurisdiction in which you reside; 
          (5) you will not access the Services through automated or non-human means, whether through a bot, script or otherwise; (6) 
          you will not use the Services for any illegal or unauthorized purpose; and (7) your use of the Services will not violate any 
          applicable law or regulation.<br></br>
          If you provide any information that is untrue, inaccurate, not current, or incomplete, we have the right to suspend or terminate
          your account and refuse any and all current or future use of the Services (or any portion thereof).
        </p>

        <h2 style={styles.sectionTitle}>3. User Registration</h2>
        <p>
          You may be required to register with the Services. 
          You agree to keep your password confidential and will be responsible for all use of your account and password. 
          We reserve the right to remove, reclaim, or change a username you select if we determine, in our sole discretion, 
          that such username is inappropriate, obscene, or otherwise objectionable.
        </p>

        <h2 style={styles.sectionTitle}>4. Privacy Notice</h2>
        <p>
          We care about data privacy and security.
          Please review our <a href="http://localhost:5173/privacy_policy">Privacy Notice</a> to understand our use of your personal information.
          You acknowledge that you have reviewed and understand our Privacy Notice.
        </p>

        <h2 style={styles.sectionTitle}>5. Disclaimer & Limitation of Liability </h2>
        <p>
          THE SERVICES PROVIDED BY OL'7 ARE OFFERED ON AN “AS IS” AND “AS AVAILABLE” BASIS. 
          WHILE WE MAKE REASONABLE EFFORTS TO ENSURE THE ACCURACY, RELIABILITY, AND AVAILABILITY OF THE SERVICES, WE DO NOT GUARANTEE THAT THE 
          SERVICES WILL BE UNINTERRUPTED, ERROR-FREE, OR COMPLETELY SECURE.<br></br>
          <br></br>
          TO THE MAXIMUM EXTENT PERMITTED UNDER APPLICABLE EU AND PORTUGUESE LAW, OL'7 
          SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES, 
          INCLUDING BUT NOT LIMITED TO LOSS OF DATA, PROFITS, OR BUSINESS OPPORTUNITIES, 
          ARISING FROM THE USE OF, OR INABILITY TO USE, THE SERVICES.<br></br>
          THE SERVICES MAY INCLUDE LINKS TO THIRD-PARTY WEBSITES OR CONTENT.
          OL'7 DOES NOT CONTROL, ENDORSE, OR ASSUME RESPONSIBILITY FOR ANY THIRD-PARTY CONTENT, PRODUCTS, OR SERVICES. USERS ENGAGE WITH
          SUCH THIRD-PARTY CONTENT AT THEIR OWN RISK.<br></br>
          <br></br>
          USERS ARE SOLELY RESPONSIBLE FOR ANY CONTENT THEY SUBMIT, SHARE, OR INTERACT WITH ON THE PLATFORM.
          THE SERVICES DO NOT CONSTITUTE PROFESSIONAL ADVICE OF ANY KIND. USERS SHOULD SEEK INDEPENDENT ADVICE WHEN APPROPRIATE.<br></br>
          <br></br>
          BY USING THE SERVICES, YOU ACKNOWLEDGE AND ACCEPT THAT USE IS AT YOUR OWN RISK AND THAT THIS SECTION SERVES AS BOTH A DISCLAIMER OF WARRANTIES AND A 
          LIMITATION OF LIABILITY UNDER EU LAW.
        </p>

        <h2 style={styles.sectionTitle}>6. Termination</h2>
        <p>
          We may suspend or terminate your account for violation of these Terms or any applicable law.<br></br>
          Users may delete their account at any time, subject to our data retention obligations.
        </p>

        <h2 style={styles.sectionTitle}>7. Governing Law</h2>
        <p>
          These Terms of Use and your use of the Services shall be governed by and construed in accordance with the laws of Portugal, 
          without regard to its conflict of law principles. Any disputes arising out of or in connection with these Terms shall be 
          submitted to the competent courts of Portugal, except where mandatory EU consumer protection laws provide otherwise.
        </p>

        <h2 style={styles.sectionTitle}>8. Contacts Us</h2>
        <p>
          In order to resolve a complaint regarding the services or to receive further information regarding use of the services, please contact us at:
          <br></br>
          suport@ol7.pt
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

export default TermsService;