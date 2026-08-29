import { useEffect, useRef, useState } from 'react';

export default function EditableHeaderInput({ position, valeurInitiale, onValider, onAnnuler }) {
  const [valeur, setValeur] = useState(valeurInitiale);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const valider = () => {
    const texteFinal = valeur.trim() || valeurInitiale;
    onValider(texteFinal);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') valider();
    if (e.key === 'Escape') onAnnuler();
  };

  return (
    <input
      ref={inputRef}
      value={valeur}
      onChange={(e) => setValeur(e.target.value)}
      onBlur={valider}
      onKeyDown={handleKeyDown}
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        width: position.width,
        height: position.height,
      }}
      className="z-30 px-2 text-sm font-semibold text-gray-700 bg-white border-2 border-primary-400 rounded-md outline-none text-center"
    />
  );
}