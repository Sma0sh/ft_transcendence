import AppLayout from '../components/layout/app/App_layout'
import './styles/Terms_Policy.css'

const TermsService = ({ user, onLogout }) => {
  return (
    <AppLayout user={user} onLogout={onLogout}>
      <div className="max-w-4xl mx-auto text-gray-300 leading-relaxed text-justify">
        <h1 className="text-3xl font-bold text-white mb-2">
          Terms of Service
        </h1>

        <p className="text-sm font-semibold text-blue-400 mb-6">Last updated June 1, 2026</p>

        <p>
          We are TaskCast doing business as TaskCast ("TaskCast," "we," "us," or "our").<br />
          We operate the website https://taskcast.42.fr (the "Website") through which we provide you our services
          (collectively, the "Services" which include the provision and use of the Website).<br />
          You may contact us through the means indicated in the Contacts section.<br />
          <br />
          These Terms of Service constitute a legally binding agreement made between you, whether personally or on behalf of an entity ("you")
          concerning your access to and use of the Website and the Services. You agree that by accessing the Services, you have read, understood,
          and agree to be bound by all of these Terms of Service. IF YOU DO NOT AGREE WITH ALL OF THESE TERMS OF SERVICE, THEN YOU ARE EXPRESSLY
          PROHIBITED FROM USING THE SERVICES AND YOU MUST DISCONTINUE USE IMMEDIATELY.<br />
          <br />
          Supplemental terms and conditions or documents that may be posted on the Website from time to time are hereby expressly incorporated
          herein by reference. We reserve the right, in our sole discretion, to make changes or modifications to these Terms of Service from
          time to time. We will notify you of material changes via the email address registered to your account. Continued use of the Services
          after the effective date of such changes constitutes your acceptance of the revised Terms of Service.<br />
          <br />
          The Services are intended for users who are at least 18 years old.
          Persons under the age of 18 are not permitted to use or register for the Services.
        </p>

        <div className="policy-sections mt-8 space-y-8">

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Our Website and Services</h2>
            <p>
              TaskCast is a web-based task and project management platform. The Services allow users to create and manage workspaces,
              organise work into projects and tasks, collaborate with team members, and track progress in real time.
              Users may create an account using an email address and password, or by authenticating via Google Sign-In.
              Access to the Services is provided via a web interface and requires registration of a user account.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">User Representations</h2>
            <p>
              By using the Services, you represent and warrant that: (1) all registration information you submit will be true, accurate,
              current, and complete; (2) you will maintain the accuracy of such information and promptly update such registration information
              as necessary; (3) you have the legal capacity and you agree to comply with these Terms of Service; (4) you are not a minor in the
              jurisdiction in which you reside; (5) you will not access the Services through automated or non-human means, whether through a
              bot, script or otherwise; (6) you will not use the Services for any illegal or unauthorized purpose; and (7) your use of the
              Services will not violate any applicable law or regulation.<br />
              If you provide any information that is untrue, inaccurate, not current, or incomplete, we have the right to suspend or terminate
              your account and refuse any and all current or future use of the Services (or any portion thereof).
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">User Registration</h2>
            <p>
              You may be required to register with the Services.
              You agree to keep your password confidential and will be responsible for all use of your account and password.
              We reserve the right to remove, reclaim, or change a username you select if we determine, in our sole discretion,
              that such username is inappropriate, obscene, or otherwise objectionable.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Prohibited Activities</h2>
            <p>You may not access or use the Services for any purpose other than that for which we make them available. As a user, you agree not to:</p>
            <ul className="list-disc ml-12 mt-2 mb-4 space-y-1">
              <li>Use the Services for any unlawful purpose or in violation of any applicable law or regulation.</li>
              <li>Upload or transmit content that is defamatory, obscene, hateful, or otherwise objectionable.</li>
              <li>Impersonate any person or entity, or misrepresent your affiliation with any person or entity.</li>
              <li>Attempt to gain unauthorised access to any part of the Services, other user accounts, or connected systems.</li>
              <li>Use automated means (bots, scrapers, crawlers) to access, query, or extract data from the Services without prior written consent.</li>
              <li>Interfere with or disrupt the integrity or performance of the Services or data contained therein.</li>
              <li>Harass, abuse, or harm another person through use of the Services.</li>
              <li>Use the Services to transmit any unsolicited commercial communications (spam).</li>
            </ul>
            <p>
              Violation of these prohibitions may result in immediate suspension or termination of your account and may be reported to
              relevant law enforcement authorities.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Intellectual Property</h2>
            <p>
              The Services and their original content, features, and functionality — including but not limited to the TaskCast name, logo,
              software, design, and documentation — are and will remain the exclusive property of TaskCast and its licensors,
              protected under applicable intellectual property laws.
            </p>
            <p className="mt-2">
              You retain ownership of any content you submit to the Services (including task names, descriptions, and project data).
              By submitting content, you grant TaskCast a limited, non-exclusive, royalty-free licence to store, display, and process
              that content solely for the purpose of providing the Services to you. This licence terminates when you delete the content
              or close your account.
            </p>
            <p className="mt-2">
              You may not copy, modify, distribute, sell, or lease any part of the Services or its underlying software,
              nor may you reverse engineer or attempt to extract the source code of the Services.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Privacy Notice</h2>
            <p>
              We care about data privacy and security.
              Please review our <a href="/privacy_policy" className="text-blue-400 hover:text-blue-300 transition-colors">Privacy Policy</a> to
              understand how we collect, use, and protect your personal information.
              You acknowledge that you have reviewed and understood our Privacy Policy.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Disclaimer &amp; Limitation of Liability</h2>
            <p>
              THE SERVICES PROVIDED BY TASKCAST ARE OFFERED ON AN "AS IS" AND "AS AVAILABLE" BASIS.
              WHILE WE MAKE REASONABLE EFFORTS TO ENSURE THE ACCURACY, RELIABILITY, AND AVAILABILITY OF THE SERVICES, WE DO NOT GUARANTEE THAT
              THE SERVICES WILL BE UNINTERRUPTED, ERROR-FREE, OR COMPLETELY SECURE.<br />
              <br />
              TO THE MAXIMUM EXTENT PERMITTED UNDER APPLICABLE EU AND PORTUGUESE LAW, TASKCAST SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL,
              OR CONSEQUENTIAL DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF DATA, PROFITS, OR BUSINESS OPPORTUNITIES, ARISING FROM THE USE OF,
              OR INABILITY TO USE, THE SERVICES.<br />
              <br />
              THE SERVICES MAY INCLUDE LINKS TO THIRD-PARTY WEBSITES OR CONTENT. TASKCAST DOES NOT CONTROL, ENDORSE, OR ASSUME RESPONSIBILITY
              FOR ANY THIRD-PARTY CONTENT, PRODUCTS, OR SERVICES. USERS ENGAGE WITH SUCH THIRD-PARTY CONTENT AT THEIR OWN RISK.<br />
              <br />
              USERS ARE SOLELY RESPONSIBLE FOR ANY CONTENT THEY SUBMIT, SHARE, OR INTERACT WITH ON THE PLATFORM.
              THE SERVICES DO NOT CONSTITUTE PROFESSIONAL ADVICE OF ANY KIND. USERS SHOULD SEEK INDEPENDENT ADVICE WHEN APPROPRIATE.<br />
              <br />
              BY USING THE SERVICES, YOU ACKNOWLEDGE AND ACCEPT THAT USE IS AT YOUR OWN RISK AND THAT THIS SECTION SERVES AS BOTH A DISCLAIMER
              OF WARRANTIES AND A LIMITATION OF LIABILITY UNDER EU LAW.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Termination</h2>
            <p>
              We may suspend or terminate your account for violation of these Terms or any applicable law.<br />
              Users may delete their account at any time, subject to our data retention obligations as described in the Privacy Policy.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Governing Law</h2>
            <p>
              These Terms of Service and your use of the Services shall be governed by and construed in accordance with the laws of Portugal,
              without regard to its conflict of law principles. Any disputes arising out of or in connection with these Terms shall be
              submitted to the competent courts of Portugal, except where mandatory EU consumer protection laws provide otherwise.
            </p>
            <p className="mt-2">
              In accordance with Regulation (EU) 2024/3228, consumers may also seek resolution through a certified consumer
              dispute resolution body. A list of bodies available in EU Member States is published by the European Commission at{' '}
              <a href="https://consumer-redress.ec.europa.eu/dispute-resolution-bodies" className="text-blue-400 underline" target="_blank" rel="noreferrer">
                consumer-redress.ec.europa.eu/dispute-resolution-bodies
              </a>.
            </p>
          </div>

          <div className="policy-section">
            <h2 className="text-lg font-semibold text-white mb-2">Contacts</h2>
            <p>
              In order to resolve a complaint regarding the Services or to receive further information regarding use of the Services,
              please contact us at:<br />
              Email: <a href="mailto:kulahmed37@gmail.com" className="text-blue-400 underline">kulahmed37@gmail.com</a>
            </p>
          </div>

        </div>

      </div>
    </AppLayout>
  )
}
export default TermsService
