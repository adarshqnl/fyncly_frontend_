// Footer.jsx
import React from 'react';
import { Share2, Mail, Globe } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#0a0a0a] text-gray-400 py-16 px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 mb-16">

          {/* Brand Section */}
          <div className="col-span-1 md:col-span-1">
            <h2 className="text-white text-2xl font-bold mb-6">Fyncly</h2>
            <p className="text-sm leading-relaxed mb-8 max-w-[200px]">
              Democratizing professional financial reporting for every business.
            </p>
            <div className="flex space-x-3">
              <button className="p-3 bg-[#1a1a1a] rounded-full hover:bg-gray-800 transition-colors">
                <Share2 size={16} className="text-gray-300" />
              </button>
              <button className="p-3 bg-[#1a1a1a] rounded-full hover:bg-gray-800 transition-colors">
                <Mail size={16} className="text-gray-300" />
              </button>
              <button className="p-3 bg-[#1a1a1a] rounded-full hover:bg-gray-800 transition-colors">
                <Globe size={16} className="text-gray-300" />
              </button>
            </div>
          </div>

          {/* Products */}
          <div>
            <h3 className="text-white text-xs font-bold uppercase tracking-widest mb-6">Products</h3>
            <ul className="space-y-4 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Project Report</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-white text-xs font-bold uppercase tracking-widest mb-6">Company</h3>
            <ul className="space-y-4 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">For Professionals</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-white text-xs font-bold uppercase tracking-widest mb-6">Resources</h3>
            <ul className="space-y-4 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white text-xs font-bold uppercase tracking-widest mb-6">Legal</h3>
            <ul className="space-y-4 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-900 pt-8 flex flex-col md:flex-row justify-between items-center text-xs">
          <p>© 2026 Fyncly. All rights reserved.</p>
          <div className="flex items-center space-x-2 mt-4 md:mt-0">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            <span className="text-gray-500">Systems Operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;