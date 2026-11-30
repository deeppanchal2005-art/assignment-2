import QRCode from 'qrcode';

export const generateQRCodeDataURL = async (data: string): Promise<string> => {
  return QRCode.toDataURL(data, {
    errorCorrectionLevel: 'M',
    width: 300,
    margin: 2,
  });
};

export const generateQRCodeBuffer = async (data: string): Promise<Buffer> => {
  return QRCode.toBuffer(data, {
    errorCorrectionLevel: 'M',
    width: 300,
    margin: 2,
  });
};
