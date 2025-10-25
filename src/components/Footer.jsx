import Container from 'react-bootstrap/Container';

function Footer({ brandColor }) {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/80 py-6 text-sm">
      <Container className="d-flex flex-column flex-md-row justify-content-between gap-3 text-slate-400">
        <div>© {new Date().getFullYear()} Campus Media Lab. All rights reserved.</div>
        <div>
          <span className="fw-semibold" style={{ color: brandColor }}>
            投票小提醒：
          </span>{' '}
          每位使用者每日限投一次，請珍惜您的票！
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
