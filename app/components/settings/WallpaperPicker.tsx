'use client';

export default function WallpaperPicker() {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      localStorage.setItem('wallpaper', reader.result as string);
      window.location.reload();
    };

    reader.readAsDataURL(file);
  };

  return (
    <label className='cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm'>
      Choose Wallpaper
      <input type='file' accept='image/*' hidden onChange={handleFileChange} />
    </label>
  );
}
