import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AuthPageShell({
  eyebrow,
  title,
  description,
  asideTitle,
  asideDescription,
  children,
}) {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />

      <main className="bg-[linear-gradient(180deg,#ffffff_0%,#fafafa_100%)]">
        <div className="mx-auto grid min-h-[calc(100vh-160px)] max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-14">
          <section className="flex flex-col justify-between rounded-[32px] border border-gray-200 bg-secondary/70 p-8 shadow-sm">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                {eyebrow}
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
                {title}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-8 text-text-secondary sm:text-base">
                {description}
              </p>
            </div>

            <div className="mt-8 rounded-[28px] border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                Why artisan lane
              </p>
              <h2 className="mt-3 text-xl font-semibold tracking-tight text-text-primary">
                {asideTitle}
              </h2>
              <p className="mt-3 text-sm leading-7 text-text-secondary">
                {asideDescription}
              </p>
            </div>
          </section>

          <section className="market-card self-center rounded-[32px] p-6 sm:p-8">
            {children}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
