import './layout_styles/Footer.css'

function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-6 mt-10">
      <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center">

        <p className="text-sm">
          © 2026 My Website
        </p>

        <div className="flex gap-4 mt-4 md:mt-0">
          <a href="#" className="hover:text-blue-400">
            Home
          </a>

          <a href="#" className="hover:text-blue-400">
            About
          </a>

          <a href="#" className="hover:text-blue-400">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;