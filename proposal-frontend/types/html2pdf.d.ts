// html2pdf.js ships no types. Minimal shim so we can call it with .set().from().save().
declare module "html2pdf.js" {
  interface Html2PdfWorker {
    set(opt: Record<string, unknown>): Html2PdfWorker;
    from(element: HTMLElement | string): Html2PdfWorker;
    save(): Promise<void>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    then(onFulfilled?: (value: any) => any): Html2PdfWorker;
  }
  function html2pdf(): Html2PdfWorker;
  export default html2pdf;
}
