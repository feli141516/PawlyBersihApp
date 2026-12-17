import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { RatingSummary, ReviewList } from "../components/ratings";
import { A, AppPage, Icon, PageHeader, PrimaryButton, Tag } from "../components/ui";
import {
  MONTHS_ID,
  bookingTimesOverlap,
  cleanMateShare,
  cleanerShare,
  formatRupiah,
  formatSchedule,
  getJakartaDateParts,
  orderStatusLabel,
  type CleanerSelection,
  type Order,
  type OrderStatus,
  useCleanMate,
} from "../state/CleanMateContext";

const cleaners: CleanerSelection[] = [
  { name: "Andi", photo: "033c5.png", petFriendly: true },
  { name: "Sinta", photo: "01a2c.png", petFriendly: true },
  { name: "Bagos", photo: "1b17d.png", petFriendly: false },
  { name: "Tiara", photo: "4af8a.png", petFriendly: false },
];

function AdminNav({ active }: { active: string }) {
  const items = [
    ["Dashboard", "/admin", "22060.svg"],
    ["Pesanan", "/admin/pesanan", "72b08.svg"],
    ["Operasional", "/admin/jadwal", "1b180.svg"],
    ["Pendapatan", "/admin/pendapatan", "43388.svg"],
  ];
  return (
    <nav className="bottom-nav admin-nav" aria-label="Navigasi Admin">
      {items.map(([label, to, icon]) => (
        <Link className={active === label ? "active" : ""} to={to} key={label}>
          <Icon name={icon} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

function Empty({ children }: { children: string }) {
  return <p className="cleaner-empty">{children}</p>;
}

function AdminOrderCard({ order }: { order: Order }) {
  return (
    <Link className="admin-order-card" to={`/admin/pesanan/${order.id}`}>
      <img src={`${A}/${order.booking.service.image}`} alt={order.booking.service.name} />
      <div>
        <b>{order.booking.service.name}</b>
        <span>
          {order.customer.name} · {order.booking.cleaner.name}
        </span>
        <span>{formatSchedule(order.booking.schedule)}</span>
        <small>{order.address.fullAddress}</small>
      </div>
      <Tag blue={order.status === "upcoming"}>{orderStatusLabel(order.status)}</Tag>
    </Link>
  );
}

export function AdminDashboardPage() {
  const { orders } = useCleanMate();
  const activeOrders = orders.filter((order) => order.status !== "cancelled");
  const totalTransactions = activeOrders.reduce(
    (sum, order) => sum + order.booking.service.price,
    0,
  );
  const cleanerTotal = activeOrders.reduce((sum, order) => sum + cleanerShare(order), 0);
  const cleanMateTotal = activeOrders.reduce((sum, order) => sum + cleanMateShare(order), 0);
  const today = getJakartaDateParts();
  const todayOrders = orders.filter(
    (order) =>
      order.booking.schedule.day === today.day &&
      MONTHS_ID.indexOf(order.booking.schedule.month as (typeof MONTHS_ID)[number]) ===
        today.monthIndex &&
      order.booking.schedule.year === today.year,
  );
  const todayActiveOrders = todayOrders.filter((order) => order.status !== "cancelled");
  const todayTransactions = todayActiveOrders.reduce(
    (sum, order) => sum + order.booking.service.price,
    0,
  );
  return (
    <AppPage bottomNav={<AdminNav active="Dashboard" />} className="admin-page">
      <header className="admin-heading">
        <div>
          <small>Operasional PawLyBersih</small>
          <h1>Dashboard Admin</h1>
        </div>
        <Link to="/admin/profil" aria-label="Profil Admin">
          A
        </Link>
      </header>
      <p className="prototype-banner">
        Prototipe lokal: data tersimpan pada perangkat ini dan belum tersinkron antarperangkat.
      </p>
      <div className="admin-stats">
        <Link to="/admin/pesanan">
          <b>{todayOrders.length}</b>
          <span>Pesanan Hari Ini</span>
        </Link>
        <Link to="/admin/pesanan">
          <b>{orders.filter((order) => order.status === "upcoming").length}</b>
          <span>Akan Datang</span>
        </Link>
        <Link to="/admin/pesanan">
          <b>
            {orders.filter((order) => ["traveling", "in_progress"].includes(order.status)).length}
          </b>
          <span>Diproses</span>
        </Link>
        <Link to="/admin/pesanan">
          <b>{orders.filter((order) => order.status === "completed").length}</b>
          <span>Selesai</span>
        </Link>
      </div>
      <h2>Ringkasan Keuangan</h2>
      <div className="admin-finance">
        <div>
          <span>Total transaksi hari ini</span>
          <b>{formatRupiah(todayTransactions)}</b>
        </div>
        <div>
          <span>Estimasi PawLyBersih hari ini (80%)</span>
          <b>
            {formatRupiah(todayActiveOrders.reduce((sum, order) => sum + cleanMateShare(order), 0))}
          </b>
        </div>
        <div>
          <span>Estimasi Cleaner hari ini (20%)</span>
          <b>
            {formatRupiah(todayActiveOrders.reduce((sum, order) => sum + cleanerShare(order), 0))}
          </b>
        </div>
        <div>
          <span>Total transaksi Customer</span>
          <b>{formatRupiah(totalTransactions)}</b>
        </div>
        <div>
          <span>Estimasi bagian seluruh Cleaner (20%)</span>
          <b>{formatRupiah(cleanerTotal)}</b>
        </div>
        <div>
          <span>Estimasi pendapatan PawLyBersih (80%)</span>
          <b>{formatRupiah(cleanMateTotal)}</b>
        </div>
      </div>
      <div className="section-heading">
        <h2>Pesanan Terbaru</h2>
        <Link to="/admin/pesanan">Lihat Semua</Link>
      </div>
      {orders.length ? (
        orders.slice(0, 3).map((order) => <AdminOrderCard order={order} key={order.id} />)
      ) : (
        <Empty>Belum ada pesanan Customer.</Empty>
      )}
      <div className="admin-shortcuts">
        <Link to="/admin/pengguna">Kelola Cleaner & Customer</Link>
        <Link to="/admin/jadwal">Jadwal Operasional</Link>
      </div>
    </AppPage>
  );
}

export function AdminOrdersPage() {
  const { orders } = useCleanMate();
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const visible = orders.filter((order) => filter === "all" || order.status === filter);
  return (
    <AppPage bottomNav={<AdminNav active="Pesanan" />} className="admin-page">
      <PageHeader title="Pengelolaan Pesanan" />
      <div className="filter-scroll">
        {[
          ["all", "Semua"],
          ["upcoming", "Akan Datang"],
          ["traveling", "Perjalanan"],
          ["in_progress", "Dikerjakan"],
          ["completed", "Selesai"],
          ["cancelled", "Dibatalkan"],
        ].map(([value, label]) => (
          <button
            className={filter === value ? "active" : ""}
            onClick={() => setFilter(value as typeof filter)}
            key={value}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="admin-order-list">
        {visible.length ? (
          visible.map((order) => <AdminOrderCard order={order} key={order.id} />)
        ) : (
          <Empty>Tidak ada pesanan pada filter ini.</Empty>
        )}
      </div>
    </AppPage>
  );
}

export function AdminOrderDetailPage() {
  const { orderId } = useParams();
  const { assignCleaner, cleanerAvailability, orders, updateOrderStatus } = useCleanMate();
  const order = orders.find((item) => item.id === orderId);
  if (!order) return <Navigate to="/admin/pesanan" replace />;
  const share = cleanerShare(order);
  return (
    <AppPage className="admin-page admin-order-detail">
      <PageHeader title="Detail Pesanan Admin" />
      <AdminOrderCard order={order} />
      <section>
        <h2>Informasi Pesanan</h2>
        <p>
          Nomor pesanan <b>{order.id}</b>
        </p>
        <p>
          Hunian <b>{order.booking.service.propertyType}</b>
        </p>
        <p>
          Cleaner <b>{order.booking.cleaner.name}</b>
        </p>
        <p>
          Jadwal <b>{formatSchedule(order.booking.schedule)}</b>
        </p>
        <p>
          Status <b>{orderStatusLabel(order.status)}</b>
        </p>
      </section>
      <section>
        <h2>Customer</h2>
        <p>{order.customer.name}</p>
        <small>{order.customer.email}</small>
      </section>
      <section>
        <h2>Alamat Layanan</h2>
        <p>{order.address.fullAddress}</p>
        {order.address.detail && <small>{order.address.detail}</small>}
      </section>
      <section>
        <h2>Informasi Hewan Peliharaan</h2>
        <p>
          {order.booking.pet.hasPet
            ? `${order.booking.pet.count} ${order.booking.pet.type}`
            : "Tidak ada"}
        </p>
      </section>
      <section>
        <h2>Penugasan Cleaner</h2>
        <select
          value={order.booking.cleaner.name}
          onChange={(event) => {
            const cleaner = cleaners.find((item) => item.name === event.target.value);
            if (cleaner) assignCleaner(order.id, cleaner);
          }}
        >
          {cleaners.map((cleaner) => (
            <option
              value={cleaner.name}
              disabled={
                orders.some(
                  (other) =>
                    other.id !== order.id &&
                    other.status !== "cancelled" &&
                    other.booking.cleaner.name === cleaner.name &&
                    bookingTimesOverlap(other.booking, order.booking),
                ) ||
                cleanerAvailability[cleaner.name] === false ||
                ((order.booking.pet.hasPet || order.booking.service.key === "pet-area") &&
                  !cleaner.petFriendly)
              }
              key={cleaner.name}
            >
              {cleaner.name}
            </option>
          ))}
        </select>
      </section>
      <section>
        <h2>Status Pesanan</h2>
        <select
          value={order.status}
          onChange={(event) => updateOrderStatus(order.id, event.target.value as OrderStatus)}
        >
          <option value="upcoming">Akan Datang</option>
          <option value="traveling">Dalam Perjalanan</option>
          <option value="in_progress">Sedang Dikerjakan</option>
          <option value="completed">Selesai</option>
          <option value="cancelled">Dibatalkan</option>
        </select>
      </section>
      <section>
        <h2>Rincian Transaksi</h2>
        <p>
          Total pembayaran <b>{formatRupiah(order.booking.service.price)}</b>
        </p>
        <p>
          Status pembayaran{" "}
          <b>{order.paymentStatus === "prototype_paid" ? "Simulasi pembayaran" : "Menunggu"}</b>
        </p>
        <p>
          Bagian Cleaner (20%) <b>{formatRupiah(share)}</b>
        </p>
        <p>
          Bagian PawLyBersih (80%) <b>{formatRupiah(cleanMateShare(order))}</b>
        </p>
      </section>
    </AppPage>
  );
}

export function AdminUsersPage() {
  const { orders, reviews } = useCleanMate();
  const customerMap = new Map(orders.map((order) => [order.customer.email, order.customer]));
  return (
    <AppPage className="admin-page">
      <PageHeader title="Cleaner & Customer" />
      <h2>Cleaner</h2>
      <div className="admin-user-list">
        {cleaners.map((cleaner) => {
          const cleanerOrders = orders.filter(
            (order) => order.booking.cleaner.name === cleaner.name,
          );
          const cleanerReviews = reviews.filter((review) => review.cleanerName === cleaner.name);
          return (
            <article className="admin-cleaner-rating" key={cleaner.name}>
              <img src={`${A}/${cleaner.photo}`} alt={cleaner.name} />
              <div>
                <b>{cleaner.name}</b>
                <span>{cleanerOrders.length} pesanan</span>
                <small>
                  {cleanerOrders.filter((order) => order.status === "completed").length} selesai
                </small>
                <RatingSummary reviews={cleanerReviews} />
              </div>
              <div className="admin-cleaner-reviews">
                <ReviewList reviews={cleanerReviews} showOrder showCustomer />
              </div>
            </article>
          );
        })}
      </div>
      <h2>Customer</h2>
      <div className="admin-user-list">
        {[...customerMap.values()].map((customer) => (
          <article key={customer.email}>
            <img src={`${A}/${customer.photo ?? "87e2c.png"}`} alt={customer.name} />
            <div>
              <b>{customer.name}</b>
              <span>{customer.email}</span>
              <small>
                {orders.filter((order) => order.customer.email === customer.email).length} pesanan
              </small>
            </div>
          </article>
        ))}
        {!customerMap.size && <Empty>Belum ada Customer dengan riwayat pemesanan.</Empty>}
      </div>
    </AppPage>
  );
}

export function AdminSchedulePage() {
  const { orders } = useCleanMate();
  const today = getJakartaDateParts();
  const [day, setDay] = useState(today.day);
  const [cleaner, setCleaner] = useState("Semua");
  const [monthIndex, setMonthIndex] = useState(today.monthIndex);
  const [year, setYear] = useState(today.year);
  const monthOrders = orders.filter(
    (order) =>
      order.booking.schedule.month === MONTHS_ID[monthIndex] &&
      order.booking.schedule.year === year &&
      order.status !== "cancelled" &&
      (cleaner === "Semua" || order.booking.cleaner.name === cleaner),
  );
  const selected = monthOrders.filter((order) => order.booking.schedule.day === day);
  const count = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(year, monthIndex, 1)).getUTCDay() + 6) % 7;
  const move = (amount: number) => {
    const next = monthIndex + amount;
    if (next < 0) {
      setMonthIndex(11);
      setYear(year - 1);
    } else if (next > 11) {
      setMonthIndex(0);
      setYear(year + 1);
    } else setMonthIndex(next);
    setDay(1);
  };
  return (
    <AppPage bottomNav={<AdminNav active="Operasional" />} className="admin-page">
      <PageHeader title="Jadwal Operasional" />
      <select
        className="admin-cleaner-filter"
        value={cleaner}
        onChange={(event) => setCleaner(event.target.value)}
      >
        <option>Semua</option>
        {cleaners.map((item) => (
          <option key={item.name}>{item.name}</option>
        ))}
      </select>
      <h2 className="month-title">
        <button onClick={() => move(-1)}>‹</button>
        <span>
          {MONTHS_ID[monthIndex]} {year}
        </span>
        <button onClick={() => move(1)}>›</button>
      </h2>
      <div className="calendar compact">
        <div className="week">
          {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        <div className="days">
          {Array.from({ length: offset }, (_, index) => (
            <i key={index} />
          ))}
          {Array.from({ length: count }, (_, index) => index + 1).map((item) => (
            <button
              className={`${day === item ? "active" : ""} ${
                monthOrders.some((order) => order.booking.schedule.day === item) ? "has-job" : ""
              } ${
                today.day === item && today.monthIndex === monthIndex && today.year === year
                  ? "is-today"
                  : ""
              }`}
              onClick={() => setDay(item)}
              key={item}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <h2>
        Jadwal {day} {MONTHS_ID[monthIndex]} {year}
      </h2>
      {selected.length ? (
        selected.map((order) => <AdminOrderCard order={order} key={order.id} />)
      ) : (
        <Empty>Tidak ada pekerjaan pada tanggal ini.</Empty>
      )}
    </AppPage>
  );
}

export function AdminIncomePage() {
  const { orders } = useCleanMate();
  const activeOrders = orders.filter((order) => order.status !== "cancelled");
  const completed = orders.filter((order) => order.status === "completed");
  const totalTransactions = completed.reduce((sum, order) => sum + order.booking.service.price, 0);
  const cleanerTotal = completed.reduce((sum, order) => sum + cleanerShare(order), 0);
  const estimatedTransactions = activeOrders.reduce(
    (sum, order) => sum + order.booking.service.price,
    0,
  );
  return (
    <AppPage bottomNav={<AdminNav active="Pendapatan" />} className="admin-page">
      <PageHeader title="Pendapatan PawLyBersih" />
      <section className="revenue-setting">
        <h2>Pembagian Pendapatan Tetap</h2>
        <p>Setiap transaksi dibagi otomatis: PawLyBersih 80% dan Cleaner 20%.</p>
      </section>
      <div className="admin-finance large">
        <div>
          <span>Estimasi seluruh transaksi aktif</span>
          <b>{formatRupiah(estimatedTransactions)}</b>
        </div>
        <div>
          <span>Total transaksi selesai</span>
          <b>{formatRupiah(totalTransactions)}</b>
        </div>
        <div>
          <span>Pendapatan Cleaner diperoleh (20%)</span>
          <b>{formatRupiah(cleanerTotal)}</b>
        </div>
        <div>
          <span>Pendapatan PawLyBersih diperoleh (80%)</span>
          <b>{formatRupiah(totalTransactions - cleanerTotal)}</b>
        </div>
      </div>
      <h2>Riwayat Transaksi</h2>
      {completed.length ? (
        completed.map((order) => <AdminOrderCard order={order} key={order.id} />)
      ) : (
        <Empty>Belum ada transaksi pekerjaan selesai.</Empty>
      )}
    </AppPage>
  );
}

export function AdminProfilePage() {
  const { currentUser, logout } = useCleanMate();
  const navigate = useNavigate();
  return (
    <AppPage className="admin-page">
      <PageHeader title="Profil Admin" />
      <div className="admin-profile">
        <span>A</span>
        <h2>{currentUser?.name}</h2>
        <p>{currentUser?.email}</p>
      </div>
      <PrimaryButton
        secondary
        onClick={() => {
          logout();
          navigate("/login");
        }}
      >
        Keluar
      </PrimaryButton>
    </AppPage>
  );
}
