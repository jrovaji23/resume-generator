import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchTemplatePreview, readTemplatePreview } from "@/pages/admin/templatePreview.ts";

export function AdminTemplatePreviewPage() {
  const [searchParams] = useSearchParams();
  const stamp = searchParams.get("at");
  const [pdfUrl, setPdfUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let objectUrl = "";
    const draft = readTemplatePreview();

    if (!draft) {
      setError("Сначала откройте предпросмотр из редактора шаблона.");
      return;
    }

    setError("");
    setPdfUrl("");

    fetchTemplatePreview(draft)
      .then((blob) => {
        if (cancelled) {
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        setPdfUrl(objectUrl);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : "Не удалось собрать предпросмотр");
        }
      });

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [stamp]);

  return (
    <div className="fixed inset-0 bg-neutral-800">
      {pdfUrl ? (
        <iframe title="Предпросмотр резюме" src={pdfUrl} className="h-full w-full border-0" />
      ) : (
        <p className="px-6 py-16 text-center text-sm text-white">
          {error || "Сборка предпросмотра..."}
        </p>
      )}
    </div>
  );
}
