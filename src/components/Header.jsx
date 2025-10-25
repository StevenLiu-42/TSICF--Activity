import Navbar from 'react-bootstrap/Navbar';
import Container from 'react-bootstrap/Container';

function Header({ headline }) {
  return (
    <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur">
      <Navbar expand="lg" className="py-4">
        <Container className="d-flex flex-column flex-lg-row align-items-start gap-3">
          <div className="text-start">
            <h1
              className="m-0 text-3xl font-bold tracking-tight"
              style={{ color: headline.brandColor }}
            >
              {headline.title}
            </h1>
            <p className="mt-2 text-base text-slate-300">{headline.subtitle}</p>
          </div>
          <div className="ms-lg-auto rounded-full border border-slate-800 px-4 py-2 text-sm text-slate-300 shadow-sm">
            即日起開放投票，快揪朋友一起支持！
          </div>
        </Container>
      </Navbar>
    </header>
  );
}

export default Header;
