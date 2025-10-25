import Button from 'react-bootstrap/Button';
import Spinner from 'react-bootstrap/Spinner';
import { HandThumbsUpFill } from 'react-bootstrap-icons';

function LikeButton({ likeCount, disabled, isPending, onClick }) {
  return (
    <Button
      className="btn-like w-100 justify-content-center"
      onClick={onClick}
      disabled={disabled || isPending}
      variant="link"
    >
      {isPending ? (
        <Spinner animation="border" size="sm" role="status">
          <span className="visually-hidden">Liking…</span>
        </Spinner>
      ) : (
        <HandThumbsUpFill />
      )}
      <span>{disabled ? '已投票' : '按讚投票'}</span>
      <span className="rounded-full bg-white/15 px-2 py-1 text-xs uppercase tracking-wide">
        {likeCount}
      </span>
    </Button>
  );
}

export default LikeButton;
