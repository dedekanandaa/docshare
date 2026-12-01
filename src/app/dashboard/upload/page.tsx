import UploadForm from "./form";

export default function UploadPage() {
  return <><div className="topline"><div className="crumb">Workspace / <a href="/dashboard">Documents</a> / Upload</div><div className="avatar">DS</div></div><div className="heading-row"><div><h1>Upload document</h1><p className="subtitle">Publish an HTML report or guide as a shareable page.</p></div></div><div className="notice"><strong>HTML isolation:</strong> Documents render inside an empty sandbox. Scripts, forms and same-origin access stay disabled; some files may render with reduced functionality.</div><UploadForm /></>;
}
