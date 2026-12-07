export default function Footer() {
  return (
    <footer className="secondary border-t primary-border-color flex justify-center p-3 md:p-3 z-10">
      © {new Date().getFullYear()}
    </footer>
  );
}
