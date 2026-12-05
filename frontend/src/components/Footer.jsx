
function Footer() {
  return (
    <footer className="eca-footer">
      <div className="eca-footer-inner">
        <div className="eca-footer-top">
          <div>
            <h2>ELECTION CANDIDATE ANALYZER</h2>
            <p>
              Making election information easier to explore and understand.
            </p>
          </div>

          <a href="#home" className="eca-footer-back">
            Back to top ↑
          </a>
        </div>

        <div className="eca-footer-divider" />

        <div className="eca-footer-bottom">
          <span>© {new Date().getFullYear()} Election Candidate Analyzer</span>
          <span>Academic Project · Sample Data May Be Used</span>
        </div>
      </div>

      <style>{`
        .eca-footer {
          padding: 35px 6% 22px;
          background: #5c0017;
          color: #fff8e7;
        }

        .eca-footer-inner {
          max-width: 1240px;
          margin: 0 auto;
        }

        .eca-footer-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 24px;
        }

        .eca-footer-top h2 {
          margin: 0;
          font-size: 13px;
          letter-spacing: 1.5px;
        }

        .eca-footer-top p {
          max-width: 420px;
          margin: 10px 0 0;
          color: #e9d8cf;
          font-size: 12px;
          line-height: 1.8;
        }

        .eca-footer-back {
          color: #e0b975;
          font-size: 12px;
          text-decoration: none;
        }

        .eca-footer-divider {
          height: 1px;
          margin: 27px 0 16px;
          background: rgba(255, 248, 231, 0.2);
        }

        .eca-footer-bottom {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          color: #e9d8cf;
          font-size: 10px;
          line-height: 1.7;
        }

        @media (max-width: 600px) {
          .eca-footer-bottom {
            flex-direction: column;
          }
        }
      `}</style>
    </footer>
  );
}

export default Footer;