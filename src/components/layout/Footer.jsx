import React from 'react';
import { Sparkles } from '../common/Icons.jsx';

export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-content fade-in-up">
        <div className="footer-logo">
          Petals <Sparkles size={20} />
        </div>
        <p className="footer-text">
          A place for your thoughts, dreams, and memories.
          <br />
          <span className="footer-credits">Developed by Fathima Fida</span>
        </p>
        <div className="footer-copyright">
          &copy; 2026 Petals. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
