import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import VideoCard from './VideoCard.jsx';

function VideoGrid({ videos, likeVideo, pendingLikeId, likedVideoIds }) {
  if (!videos?.length) {
    return (
      <div className="rounded-3 border border-slate-800 bg-slate-900/80 p-6 text-center text-slate-400 shadow-lg">
        尚未有影片資料，敬請期待！
      </div>
    );
  }

  return (
    <Row className="g-4">
      {videos.map((video) => (
        <Col key={video.id} xs={12} md={6} xl={4}>
          <VideoCard
            video={video}
            onLike={() => likeVideo(video)}
            isPending={pendingLikeId === video.id}
            isLiked={likedVideoIds.has(video.id)}
          />
        </Col>
      ))}
    </Row>
  );
}

export default VideoGrid;
