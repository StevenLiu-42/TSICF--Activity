import Card from 'react-bootstrap/Card';
import Badge from 'react-bootstrap/Badge';
import Stack from 'react-bootstrap/Stack';
import LikeButton from './LikeButton.jsx';

function VideoCard({ video, onLike, isPending, isLiked }) {
  const youtubeUrl = `https://www.youtube.com/watch?v=${video.youtubeId}`;
  const facebookUrl = video.facebookId.startsWith('http')
    ? video.facebookId
    : `https://www.facebook.com/${video.facebookId}`;

  const thumbnailUrl = `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`;

  return (
    <Card className="h-100 overflow-hidden border-slate-800 bg-slate-900/80 card-gradient text-slate-100 shadow-lg">
      <div className="relative">
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="d-block overflow-hidden"
        >
          <img
            src={thumbnailUrl}
            alt={`${video.name} YouTube thumbnail`}
            className="w-100 object-cover transition duration-500 hover:scale-105"
          />
        </a>
        <div className="position-absolute top-0 end-0 m-3 rounded bg-black/60 px-3 py-1 text-sm text-white shadow">
          總讚數 {video.counts.total}
        </div>
      </div>

      <Card.Body className="d-flex flex-column gap-3">
        <div>
          <Card.Title className="mb-2 text-xl font-semibold text-white">
            {video.name}
          </Card.Title>
          <Stack direction="horizontal" gap={2} className="flex-wrap text-xs text-slate-300">
            <Badge bg="dark" className="border border-slate-700 text-uppercase">
              Youtube讚數 {video.counts.youtube}
            </Badge>
            <Badge bg="dark" className="border border-slate-700 text-uppercase">
              Facebook讚數 {video.counts.facebook}
            </Badge>
            <Badge bg="dark" className="border border-slate-700 text-uppercase">
              網頁讚數 {video.counts.web}
            </Badge>
          </Stack>
        </div>

        <div className="mt-auto d-flex flex-column gap-2">
          <Stack direction="horizontal" gap={2} className="flex-wrap">
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="btn btn-outline-light btn-sm"
            >
              觀看 YouTube
            </a>
            <a
              href={facebookUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="btn btn-outline-primary btn-sm"
            >
              觀看 Facebook
            </a>
          </Stack>

          <LikeButton
            likeCount={video.counts.web}
            onClick={onLike}
            disabled={isLiked}
            isPending={isPending}
          />
        </div>
      </Card.Body>
    </Card>
  );
}

export default VideoCard;
