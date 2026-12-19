import ImageViewer from '../ImageViewer/ImageViewer'

export default function AssetMedia({ asset, label }) {
  return <ImageViewer asset={asset} label={label} variant="exhibit" />
}
