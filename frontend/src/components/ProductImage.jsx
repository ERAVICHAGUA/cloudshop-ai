export default function ProductImage({ image, name, showCredit = false }) {
  if (!image) return <span className="product-placeholder" aria-hidden="true">⌘</span>;

  if (typeof image === "string" || image.column === undefined) {
    return (
      <>
        <img
          src={typeof image === "string" ? image : image.src}
          alt={name}
          className={showCredit ? undefined : "product-photo"}
          loading={showCredit ? undefined : "lazy"}
        />
        {showCredit && image.credit && (
          <small className="product-photo-credit">
            Foto de <a href={image.credit.source}>{image.credit.author}</a>
            {" · "}<a href={image.credit.licenseUrl}>{image.credit.license}</a>
            {image.credit.note && ` · ${image.credit.note}`}
          </small>
        )}
      </>
    );
  }

  return (
    <>
      <div className="product-sheet-viewport">
        <img
          src={image.src}
          alt={`Imagen referencial de ${name}`}
          className="product-sheet-image"
          style={{ left: `${image.column * -100}%`, top: `${image.row * -100}%` }}
          loading={showCredit ? undefined : "lazy"}
        />
      </div>
      {showCredit && <small className="product-photo-credit">Imagen referencial</small>}
    </>
  );
}
