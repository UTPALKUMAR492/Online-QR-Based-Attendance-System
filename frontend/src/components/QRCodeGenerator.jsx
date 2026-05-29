import QRCode from 'react-qr-code';

const QRCodeGenerator = ({ token, expiresAt }) => {
  if (!token) {
    return <p>No active attendance session. Create one to generate a QR code.</p>;
  }

  return (
    <div className="qr-card">
      <QRCode value={token} size={256} level="H" />
      <div className="qr-details">
        <p><strong>Token:</strong> {token}</p>
        <p><strong>Expires At:</strong> {new Date(expiresAt).toLocaleTimeString()}</p>
      </div>
    </div>
  );
};

export default QRCodeGenerator;
