import { QRCodeCanvas } from 'qrcode.react'
export default function QRBox({ value }) {
  return (
    <div className="bg-gray-900 p-4 rounded flex gap-4 items-center">
      <QRCodeCanvas value={value} size={140}/>
      <div>
        <div className="break-all text-sm">{value}</div>
        <div className="text-xs text-gray-400">Scan or open this link</div>
      </div>
    </div>
  )
}
