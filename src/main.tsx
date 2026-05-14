import { StrictMode, useMemo, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

type BatchStatus = "已卸车" | "未卸车";

type Batch = {
  id: string;
  status: BatchStatus;
  place: string;
  time: string;
  count: number;
};

type View =
  | "home"
  | "addVehicles"
  | "unload"
  | "batchDetail"
  | "history"
  | "storageForm"
  | "storageAdded"
  | "queryLogin"
  | "queryResult"
  | "queryEmpty";

type Vehicle = {
  id: string;
  plate: string;
  time: string;
};

type StoragePoint = {
  name: string;
  address: string;
};

const initialBatches: Batch[] = [
  { id: "PC20260324001", status: "已卸车", place: "白云路188号", time: "08:30", count: 5 },
  { id: "PC20260324002", status: "未卸车", place: "体育东路", time: "10:15", count: 6 },
  { id: "PC20260324003", status: "已卸车", place: "白云路188号", time: "08:30", count: 5 },
];

const initialVehicles: Vehicle[] = [
  { id: "v1", plate: "A36985", time: "2026-03-24 08:30" },
  { id: "v2", plate: "A136806", time: "2026-03-24 08:30" },
  { id: "v3", plate: "A36985", time: "2026-03-24 08:30" },
  { id: "v4", plate: "A36985", time: "2026-03-24 08:30" },
];

const unloadBatches: Batch[] = [
  { id: "PC20260324004", status: "未卸车", place: "张先生", time: "2020-03-02 14:20", count: 2 },
  { id: "PC20260324005", status: "未卸车", place: "张先生", time: "2020-03-02 14:20", count: 1 },
  { id: "PC20260324006", status: "未卸车", place: "李先生", time: "2020-03-02 14:20", count: 5 },
  { id: "PC20260324007", status: "未卸车", place: "柳先生", time: "2020-03-02 14:20", count: 7 },
  { id: "PC20260324008", status: "未卸车", place: "张先生", time: "2020-03-02 14:20", count: 13 },
];

const historyBatches: Batch[] = [
  { id: "PC20260324004", status: "已卸车", place: "王先生", time: "2020-03-02 14:20", count: 2 },
  { id: "PC20260324005", status: "未卸车", place: "张先生", time: "2020-03-02 14:20", count: 1 },
  { id: "PC20260324006", status: "未卸车", place: "李先生", time: "2020-03-02 14:20", count: 5 },
  { id: "PC20260324007", status: "已卸车", place: "柳先生", time: "2020-03-02 14:20", count: 7 },
  { id: "PC20260324008", status: "已卸车", place: "张先生", time: "2020-03-02 14:20", count: 13 },
];

const storagePoints = ["高禾路跨002存放点", "天河路下05存放点", "高禾篮球12台存放点", "番禺大石001存放点"];

type IconName =
  | "ban"
  | "statCreate"
  | "statTow"
  | "statUnload"
  | "createBatch"
  | "unload"
  | "history"
  | "continue"
  | "place"
  | "time"
  | "count"
  | "arrowRight"
  | "scan"
  | "keyboard"
  | "plate"
  | "deleteClose";

const iconSrc: Record<IconName, string> = {
  ban: "assets/icon-ban.svg",
  statCreate: "assets/icon-stat-create.svg",
  statTow: "assets/icon-stat-tow.svg",
  statUnload: "assets/icon-stat-unload.svg",
  createBatch: "assets/icon-create-batch.svg",
  unload: "assets/icon-unload.svg",
  history: "assets/icon-history.svg",
  continue: "assets/icon-continue.svg",
  place: "assets/icon-place.svg",
  time: "assets/icon-time.svg",
  count: "assets/icon-count.svg",
  arrowRight: "assets/icon-arrow-right.svg",
  scan: "assets/icon-scan.svg",
  keyboard: "assets/icon-keyboard.svg",
  plate: "assets/icon-plate.svg",
  deleteClose: "assets/icon-delete-close.svg",
};

function Icon({ name }: { name: IconName }) {
  return <img className="figma-icon" src={iconSrc[name]} alt="" aria-hidden="true" draggable={false} />;
}

function PhoneStatusIcons() {
  return (
    <div className="status-icons" aria-hidden="true">
      <span className="signal-bars">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="wifi-mark">
        <i />
        <i />
        <i />
      </span>
      <span className="battery-mark">
        <i />
      </span>
    </div>
  );
}

function MiniProgramCapsule() {
  return (
    <div className="capsule" aria-hidden="true">
      <span className="capsule-dots">
        <i />
        <i />
      </span>
      <span className="capsule-divider" />
      <span className="capsule-ring">
        <i />
      </span>
    </div>
  );
}

function TopBar({
  title,
  canBack,
  onBack,
  showTitle = true,
  dimmed = false,
}: {
  title?: string;
  canBack?: boolean;
  onBack?: () => void;
  showTitle?: boolean;
  dimmed?: boolean;
}) {
  return (
    <div className={`top-bar ${dimmed ? "is-dimmed" : ""}`}>
      <img className="status-bar-file" src="assets/status-bar.png" alt="" aria-hidden="true" draggable={false} />
      {canBack ? (
        <button className="back-button" type="button" onClick={onBack} aria-label="返回">
          <Icon name="arrowRight" />
        </button>
      ) : null}
      {showTitle && title ? <h1 className="nav-title">{title}</h1> : null}
    </div>
  );
}

function Stat({ icon, label, value }: { icon: "create" | "tow" | "unload"; label: string; value: string }) {
  const iconName = icon === "create" ? "statCreate" : icon === "tow" ? "statTow" : "statUnload";

  return (
    <div className="stat">
      <div className="stat-label">
        <Icon name={iconName} />
        <span>{label}</span>
      </div>
      <strong>{value}</strong>
    </div>
  );
}

function BatchCard({
  batch,
  onDelete,
  onOpen,
}: {
  batch: Batch;
  onDelete: () => void;
  onOpen: () => void;
}) {
  const [offset, setOffset] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);
  const [dragged, setDragged] = useState(false);
  const open = offset < -80;

  const begin = (x: number) => {
    setStartX(x);
    setDragged(false);
  };
  const move = (x: number) => {
    if (startX === null) return;
    const delta = Math.max(-132, Math.min(0, x - startX));
    if (Math.abs(delta) > 8) setDragged(true);
    setOffset(delta);
  };
  const end = () => {
    setOffset(offset < -66 ? -120 : 0);
    setStartX(null);
  };
  const openDetail = () => {
    if (dragged || open) return;
    onOpen();
  };

  return (
    <div className="swipe-shell">
      <button className="delete-action" type="button" onClick={onDelete}>
        删除
      </button>
      <article
        className="batch-card"
        style={{ transform: `translateX(${offset}px)` }}
        onClick={openDetail}
        onPointerDown={(event) => begin(event.clientX)}
        onPointerMove={(event) => move(event.clientX)}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <div className="batch-head">
          <div className="batch-id">
            <span>{batch.id}</span>
            <em className={batch.status === "已卸车" ? "done" : "todo"}>{batch.status}</em>
          </div>
          <Icon name="arrowRight" />
        </div>
        <div className="line" />
        <div className="batch-meta">
          <div>
            <label>
              <Icon name="place" />
              地点
            </label>
            <b>{batch.place}</b>
          </div>
          <div>
            <label>
              <Icon name="time" />
              时间
            </label>
            <b>{batch.time}</b>
          </div>
          <div>
            <label>
              <Icon name="count" />
              数量
            </label>
            <b>{batch.count}</b>
          </div>
        </div>
      </article>
    </div>
  );
}

function HomePage({
  batches,
  onNavigate,
  onDelete,
  onOpenBatch,
}: {
  batches: Batch[];
  onNavigate: (view: View) => void;
  onDelete: (id: string) => void;
  onOpenBatch: (batch: Batch) => void;
}) {
  const [period, setPeriod] = useState<"day" | "month" | "year">("day");
  const statValues = {
    day: { created: "3", moved: "12", unloaded: "2" },
    month: { created: "28", moved: "146", unloaded: "21" },
    year: { created: "312", moved: "1820", unloaded: "268" },
  }[period];

  return (
    <>
      <TopBar title="违规电动车录入" />
      <div className="content-bg">
        <img className="hero-art" src="assets/hero-art.png" alt="" />

        <div className="panel stats-panel">
          <div className="tabs">
            <button className={period === "day" ? "active" : ""} type="button" onClick={() => setPeriod("day")}>本日</button>
            <span />
            <button className={period === "month" ? "active" : ""} type="button" onClick={() => setPeriod("month")}>本月</button>
            <span />
            <button className={period === "year" ? "active" : ""} type="button" onClick={() => setPeriod("year")}>本年</button>
          </div>
          <div className="stats">
            <Stat icon="create" label="创建批次数" value={statValues.created} />
            <Stat icon="tow" label="拖移车辆数" value={statValues.moved} />
            <Stat icon="unload" label="卸车批次数" value={statValues.unloaded} />
          </div>
        </div>

        <div className="panel action-panel">
          <div className="primary-actions">
            <button className="create-btn" type="button" onClick={() => onNavigate("addVehicles")}>
              <Icon name="createBatch" />
              创建拖车批次
            </button>
            <button className="unload-btn" type="button" onClick={() => onNavigate("unload")}>
              <Icon name="unload" />
              卸车
            </button>
          </div>
          <div className="divider" />
          <div className="secondary-actions">
            <button type="button" onClick={() => onNavigate("history")}>
              <Icon name="history" />
              历史记录
            </button>
            <span />
            <button type="button" onClick={() => onNavigate("addVehicles")}>
              <Icon name="continue" />
              继续处理
            </button>
          </div>
        </div>

        <div className="panel batch-panel">
          <h2>今日处理批次</h2>
          <div className="batch-list">
            {batches.map((batch) => (
              <BatchCard key={batch.id} batch={batch} onDelete={() => onDelete(batch.id)} onOpen={() => onOpenBatch(batch)} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function BatchSummary({ id = "PC20260324001" }: { id?: string }) {
  return (
    <section className="flow-summary">
      <strong>{id}</strong>
      <div className="summary-line" />
      <div className="summary-row">
        <span><Icon name="time" />创建时间</span>
        <b>2026-03-24 14:30</b>
      </div>
      <div className="summary-row">
        <span><Icon name="place" />创建人</span>
        <b>李小华(CZ2024001)</b>
      </div>
    </section>
  );
}

function VehicleCard({ vehicle, deleting, onDelete }: { vehicle: Vehicle; deleting?: boolean; onDelete?: () => void }) {
  const [offset, setOffset] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);
  const open = deleting || offset < -52;

  const begin = (x: number) => setStartX(x);
  const move = (x: number) => {
    if (startX === null) return;
    setOffset(Math.max(-80, Math.min(0, x - startX)));
  };
  const end = () => {
    setOffset(offset < -40 ? -80 : 0);
    setStartX(null);
  };

  return (
    <div className={`vehicle-shell ${open ? "is-delete-open" : ""}`}>
      <article
        className="vehicle-card"
        style={{ transform: deleting ? undefined : `translateX(${offset}px)` }}
        onPointerDown={(event) => begin(event.clientX)}
        onPointerMove={(event) => move(event.clientX)}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <div className="vehicle-info">
          <label><Icon name="plate" />车牌</label>
          <strong>{vehicle.plate}</strong>
          <label><Icon name="time" />时间</label>
          <span>{vehicle.time}</span>
        </div>
        <div className="vehicle-vline" />
        <img className="vehicle-photo" src="assets/vehicle-photo.png" alt="车辆现场照片" />
      </article>
      {open ? (
        <button className="vehicle-delete" type="button" onClick={onDelete}>
          <Icon name="deleteClose" />
          删除
        </button>
      ) : null}
    </div>
  );
}

function VehicleToolbar() {
  return (
    <div className="vehicle-toolbar">
      <button type="button">
        <Icon name="scan" />
        扫描/拍照识别
      </button>
      <span />
      <button type="button">
        <Icon name="keyboard" />
        手动输入车牌
      </button>
    </div>
  );
}

function AddVehiclesPage({
  vehicles,
  onBack,
  onDelete,
  onSubmit,
  deleteMode,
}: {
  vehicles: Vehicle[];
  onBack: () => void;
  onDelete: (id: string) => void;
  onSubmit: () => void;
  deleteMode?: boolean;
}) {
  return (
    <>
      <TopBar title="继续添加车辆" canBack onBack={onBack} />
      <PageBody>
        <div className="flow-stack">
          <BatchSummary />
          <section className="vehicle-panel">
            <VehicleToolbar />
            <div className="flow-divider" />
            <div className="vehicle-list">
              {vehicles.map((vehicle, index) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} deleting={deleteMode && index === 0} onDelete={() => onDelete(vehicle.id)} />
              ))}
            </div>
            <div className="scrollbar-sim"><i /></div>
            <div className="fixed-actions">
              <button className="ghost-action" type="button">保存</button>
              <button className="solid-action" type="button" onClick={onSubmit}>提交</button>
            </div>
          </section>
        </div>
      </PageBody>
    </>
  );
}

function UnloadBatchCard({ batch, selected, onToggle }: { batch: Batch; selected: boolean; onToggle: () => void }) {
  return (
    <article className={`unload-card ${selected ? "selected" : ""}`} onClick={onToggle}>
      <div className="unload-head">
        <button className="checkbox" type="button" aria-label="选择批次">{selected ? "✓" : ""}</button>
        <strong>{batch.id}</strong>
        <Icon name="arrowRight" />
      </div>
      <div className="flow-divider" />
      <div className="unload-meta">
        <div><label><Icon name="place" />经办人</label><b>{batch.place}</b></div>
        <div><label><Icon name="count" />数量</label><b>{batch.count}</b></div>
        <div><label><Icon name="time" />时间</label><b>{batch.time}</b></div>
      </div>
    </article>
  );
}

function UnloadPage({
  onBack,
  onAddStorage,
  showSheet,
  setShowSheet,
}: {
  onBack: () => void;
  onAddStorage: () => void;
  showSheet: boolean;
  setShowSheet: (show: boolean) => void;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([unloadBatches[0].id]);
  const [storage, setStorage] = useState(storagePoints[0]);
  const allSelected = selectedIds.length === unloadBatches.length;
  const toggleBatch = (id: string) => {
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
  };
  const toggleAll = () => setSelectedIds(allSelected ? [] : unloadBatches.map((batch) => batch.id));

  return (
    <>
      <TopBar title="卸车" canBack onBack={onBack} dimmed={showSheet} />
      <PageBody dimmed={showSheet}>
        <div className="unload-screen">
          <div className="unload-filter">
            <button className="all-select" type="button" onClick={toggleAll}>
              <span className={`checkbox ${allSelected ? "checked" : ""}`}>{allSelected ? "✓" : ""}</span>
              全选
            </button>
            <button className="add-storage-btn" type="button" onClick={onAddStorage}>添加存放点 +</button>
          </div>
          <div className="unload-list">
            {unloadBatches.map((batch) => (
              <UnloadBatchCard key={batch.id} batch={batch} selected={selectedIds.includes(batch.id)} onToggle={() => toggleBatch(batch.id)} />
            ))}
          </div>
          <button className="bottom-primary" type="button" onClick={() => setShowSheet(true)}>卸车</button>
        </div>
      </PageBody>
      {showSheet ? (
        <StorageSheet
          selected={storage}
          onSelect={(next) => {
            setStorage(next);
            setShowSheet(false);
          }}
          onClose={() => setShowSheet(false)}
          onAddStorage={onAddStorage}
        />
      ) : null}
    </>
  );
}

function StorageSheet({
  selected,
  onSelect,
  onClose,
  onAddStorage,
}: {
  selected: string;
  onSelect: (value: string) => void;
  onClose: () => void;
  onAddStorage: () => void;
}) {
  return (
    <div className="sheet">
      <div className="sheet-head">
        <strong>选择到车存放点</strong>
        <button type="button" onClick={onClose}>×</button>
      </div>
      <button className="select-field" type="button" onClick={onAddStorage}>新增存放点</button>
      <div className="sheet-options">
        {storagePoints.map((point) => (
          <button key={point} className={point === selected ? "active" : ""} type="button" onClick={() => onSelect(point)}>
            {point}
            {point === selected ? <span>✓</span> : null}
          </button>
        ))}
      </div>
      <button className="solid-action sheet-confirm" type="button" onClick={() => onSelect(selected)}>确认</button>
    </div>
  );
}

function BatchDetailPage({ onBack }: { onBack: () => void }) {
  return (
    <>
      <TopBar title="批次详情" canBack onBack={onBack} />
      <PageBody>
        <div className="flow-stack">
          <BatchSummary />
          <section className="vehicle-panel detail-vehicles">
            <div className="vehicle-list">
              {initialVehicles.slice(0, 4).map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} />
              ))}
            </div>
          </section>
        </div>
      </PageBody>
    </>
  );
}

function StorageFormPage({
  onBack,
  permission,
  setPermission,
  onSaved,
}: {
  onBack: () => void;
  permission: boolean;
  setPermission: (open: boolean) => void;
  onSaved: () => void;
}) {
  const [allowed, setAllowed] = useState(false);

  return (
    <>
      <TopBar title="添加存放点" canBack onBack={onBack} dimmed={permission} />
      <PageBody dimmed={permission}>
        <section className="storage-form">
          <div className="storage-field-row"><span>存放点名称</span><input defaultValue={allowed ? "高禾篮球12台存放点" : ""} placeholder="请填写存放点名称" /></div>
          <div className="storage-field-row has-arrow"><span>所属街道</span><select defaultValue={allowed ? "高禾街道" : ""}><option value="">请选择所属街道</option><option>高禾街道</option></select><img src="assets/icon-select-arrow.svg" alt="" /></div>
        </section>
        <section className="storage-form storage-info-card">
          <div className="location-block">
            <div className="block-head"><b><img src="assets/icon-current-location.svg" alt="" />当前位置</b><button type="button" onClick={() => setPermission(true)}><img src="assets/icon-get-location.svg" alt="" />获取位置</button></div>
            <p>{allowed ? "广东省广州市白云区高禾街道里大路89号" : "打开位置信息授权，提供更精准的服务"}</p>
          </div>
          <div className="photo-upload">
            <b><img src="assets/icon-scene-photo.svg" alt="" />现场照片</b>
            <p>请拍摄多张清晰反映存放点的现场照片包括门口、现场、标识、周围环境等</p>
            {allowed ? (
              <div className="photo-grid">
                <img src="assets/vehicle-photo.png" alt="存放点照片" />
                <img src="assets/vehicle-photo.png" alt="存放点照片" />
                <img src="assets/vehicle-photo.png" alt="存放点照片" />
                <button type="button">上传照片</button>
              </div>
            ) : (
              <button className="upload-box" type="button"><img src="assets/icon-upload-photo.svg" alt="" />上传照片</button>
            )}
          </div>
        </section>
      </PageBody>
      <button className="bottom-primary" type="button" onClick={onSaved}>保存存放点</button>
      {permission ? (
        <div className="permission-modal">
          <div>
            <strong>请求位置权限</strong>
            <p>为了便捷填写存放点的服务，需要获取您的位置信息授权</p>
            <footer>
              <button type="button" onClick={() => setPermission(false)}>不允许</button>
              <button type="button" onClick={() => { setAllowed(true); setPermission(false); }}>允许</button>
            </footer>
          </div>
        </div>
      ) : null}
    </>
  );
}

function StorageAddedPage({ onBack }: { onBack: () => void }) {
  return (
    <>
      <TopBar title="添加存放点" canBack onBack={onBack} />
      <PageBody>
        <section className="storage-form">
          <div className="storage-field-row"><span>存放点名称</span><input defaultValue="高禾篮球12台存放点" /></div>
          <div className="storage-field-row has-arrow"><span>所属街道</span><select defaultValue="高禾街道"><option>高禾街道</option></select><img src="assets/icon-select-arrow.svg" alt="" /></div>
        </section>
        <section className="storage-form storage-info-card">
          <div className="location-block">
            <div className="block-head"><b><img src="assets/icon-current-location.svg" alt="" />当前位置</b><button type="button"><img src="assets/icon-get-location.svg" alt="" />获取位置</button></div>
            <p>广东省广州市白云区高禾街道里大路89号</p>
          </div>
          <div className="photo-upload">
            <b><img src="assets/icon-scene-photo.svg" alt="" />现场照片</b>
            <p>请拍摄多张清晰反映存放点的现场照片包括门口、现场、标识、周围环境等</p>
            <div className="photo-grid">
              <img src="assets/vehicle-photo.png" alt="存放点照片" />
              <img src="assets/vehicle-photo.png" alt="存放点照片" />
              <img src="assets/vehicle-photo.png" alt="存放点照片" />
              <button type="button"><img src="assets/icon-upload-photo.svg" alt="" />上传照片</button>
            </div>
          </div>
        </section>
      </PageBody>
    </>
  );
}

function HistoryBatchCard({ batch, filtered }: { batch: Batch; filtered: boolean }) {
  return (
    <article className="history-batch-card">
      <div className="history-card-head">
        <div className="history-batch-id">
          <span>{batch.id}</span>
          <em className={batch.status === "已卸车" ? "done" : "todo"}>{batch.status}</em>
        </div>
        <Icon name="arrowRight" />
      </div>
      <div className="history-line" />
      <div className="history-card-meta">
        <div><label><Icon name="place" />经办人</label><b>{batch.place}</b></div>
        <div><label><Icon name="count" />数量</label><b>{batch.count}</b></div>
        <div><label><Icon name="time" />时间</label><b>{filtered ? "2026-03-26 14:20" : batch.time}</b></div>
      </div>
    </article>
  );
}

function DateWheel({
  year,
  month,
  day,
  setYear,
  setMonth,
  setDay,
}: {
  year: number;
  month: number;
  day: number;
  setYear: (value: number) => void;
  setMonth: (value: number) => void;
  setDay: (value: number) => void;
}) {
  const years = [2024, 2025, 2026, 2027, 2028];
  const months = [2, 3, 4, 5, 6];
  const days = [18, 19, 20, 21, 22];
  const renderColumn = (items: number[], value: number, suffix: string, onPick: (value: number) => void) => (
    <div className="wheel-column">
      {items.map((item) => (
        <button className={item === value ? "active" : ""} key={`${suffix}-${item}`} type="button" onClick={() => onPick(item)}>
          {String(item).padStart(suffix === "年" ? 4 : 2, "0")}{suffix}
        </button>
      ))}
    </div>
  );

  return (
    <div className="date-wheel">
      {renderColumn(years, year, "年", setYear)}
      {renderColumn(months, month, "月", setMonth)}
      {renderColumn(days, day, "日", setDay)}
    </div>
  );
}

function HistoryPage({ onBack }: { onBack: () => void }) {
  const [showFilter, setShowFilter] = useState(false);
  const [filtered, setFiltered] = useState(false);
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(4);
  const [day, setDay] = useState(20);
  const endDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const startDate = filtered ? "2026-03-26" : "";

  return (
    <>
      <TopBar title="拖车批次" canBack onBack={onBack} dimmed={showFilter} />
      <PageBody dimmed={showFilter}>
        <section className="history-panel">
          <div className="history-filter">
            <strong>创建时间</strong>
            <button type="button" className={startDate ? "filled" : ""} onClick={() => setShowFilter(true)}>{startDate || "开始时间"}</button>
            <span>-</span>
            <button type="button" className={filtered ? "filled" : ""} onClick={() => setShowFilter(true)}>{filtered ? endDate : "结束时间"}</button>
          </div>
          <div className="history-list">
            {historyBatches.map((batch) => <HistoryBatchCard key={batch.id} batch={batch} filtered={filtered} />)}
          </div>
        </section>
      </PageBody>
      {showFilter ? (
        <>
          <div className="history-mask" />
          <section className="time-sheet">
            <header>
              <strong>时间筛选</strong>
              <button type="button" onClick={() => setShowFilter(false)}>⌄</button>
            </header>
            <div className="time-range">
              <button type="button">2026-03-26</button>
              <span>-</span>
              <button className="active" type="button">{endDate}</button>
            </div>
            <div className="sheet-rule" />
            <DateWheel year={year} month={month} day={day} setYear={setYear} setMonth={setMonth} setDay={setDay} />
            <footer>
              <button type="button" onClick={() => { setFiltered(false); setYear(2026); setMonth(4); setDay(20); }}>重置</button>
              <button type="button" onClick={() => { setFiltered(true); setShowFilter(false); }}>确定</button>
            </footer>
          </section>
        </>
      ) : null}
    </>
  );
}

function SubmitConfirm({ onCancel, onContinue }: { onCancel: () => void; onContinue: () => void }) {
  return (
    <div className="confirm-modal">
      <section>
        <strong>存车未提交批次</strong>
        <p>请点击继续处理，提交后可创建新批次</p>
        <footer>
          <button type="button" onClick={onCancel}>取消</button>
          <button type="button" onClick={onContinue}>继续处理</button>
        </footer>
      </section>
    </div>
  );
}

function PageBody({ children, dimmed = false, className = "" }: { children: ReactNode; dimmed?: boolean; className?: string }) {
  return <div className={`subpage-body ${dimmed ? "is-dimmed" : ""} ${className}`}>{children}</div>;
}

function QueryLoginPage({ onBack, onQuery, onEmpty }: { onBack: () => void; onQuery: () => void; onEmpty: () => void }) {
  const [plate, setPlate] = useState("");
  const [plateFocused, setPlateFocused] = useState(false);
  const plateInputRef = useRef<HTMLInputElement>(null);
  const cleanPlate = plate.replace(/\s/g, "").toUpperCase();
  const chars = cleanPlate.slice(0, 6).split("");
  const activePlateIndex = Math.min(chars.length, 5);
  const submitPlate = () => {
    if (cleanPlate.length < 6) return;
    cleanPlate.includes("A36985") ? onQuery() : onEmpty();
  };

  return (
    <>
      <TopBar title="违规电动车停放查询" onBack={onBack} />
      <PageBody className="login-page-body">
        <img className="login-bg-art" src="assets/login-bg.png" alt="" aria-hidden="true" draggable={false} />
        <section className="login-controls">
          <div className="plate-box-group" role="button" tabIndex={0} onClick={() => plateInputRef.current?.focus()} aria-label="请输入你的电动车牌号">
            <span className="plate-box-row">
              {Array.from({ length: 6 }).map((_, index) => (
                <i className={plateFocused && index === activePlateIndex ? "active" : ""} key={index}>{chars[index] ?? ""}</i>
              ))}
            </span>
            <span className="plate-placeholder">请输入你的电动车牌号</span>
            <input
              ref={plateInputRef}
              className="plate-hidden-input"
              value={cleanPlate}
              inputMode="text"
              maxLength={6}
              onBlur={() => setPlateFocused(false)}
              onChange={(event) => setPlate(event.target.value.replace(/[^0-9a-zA-Z]/g, "").slice(0, 6).toUpperCase())}
              onFocus={() => setPlateFocused(true)}
            />
          </div>
          <div className="login-buttons">
            <button
              className={`login-query-btn ${cleanPlate.length >= 6 ? "enabled" : ""}`}
              type="button"
              onClick={submitPlate}
            >
              <img src="assets/icon-search-status.svg" alt="" />
              查询车辆状态
            </button>
            <button className="nearby-btn" type="button" onClick={onEmpty}>
              <img src="assets/icon-nearby-storage.svg" alt="" />
              查询附近存放点
            </button>
          </div>
          <p className="login-notice">公告：根据《广州市非机动车管理条例》，违规停放的电动车将拖移至指定存放点。查询到车辆后，请自行前往相应存放点取车。</p>
        </section>
      </PageBody>
    </>
  );
}

function QueryResultPage({ onBack }: { onBack: () => void }) {
  return (
    <>
      <TopBar title="查询结果" canBack onBack={onBack} />
      <PageBody>
        <div className="query-bg-layer" style={{ backgroundImage: 'url("assets/query-bg.png")' }} aria-hidden="true" />
        <section className="query-result-card">
          <div className="plate-result-row">
            <img className="license-plate" src="assets/license-plate-result.svg" alt="广州 A36985" />
            <em>未卸车</em>
          </div>
          <div className="query-line" />
          <div className="query-info-grid">
            <div>
              <label><img src="assets/query-time.svg" alt="" />拖车时间</label>
              <b>2026-03-24 08:30</b>
            </div>
            <div>
              <label><img src="assets/query-place.svg" alt="" />违规地点</label>
              <b>天河路188号人行道</b>
            </div>
            <div>
              <label><img src="assets/query-batch.svg" alt="" />批次号</label>
              <b>PC20260324001</b>
            </div>
            <div>
              <label><img src="assets/query-status.svg" alt="" />当前状态</label>
              <b>未卸车</b>
            </div>
          </div>
        </section>

        <section className="storage-result-card">
          <h2>存放点信息</h2>
          <div className="storage-name">
            <img src="assets/query-storage.svg" alt="" />
            高禾篮球12台存放点
          </div>
          <p>广东省广州市白云区高禾街道里大路89号</p>
          <div className="storage-photo-title">存放点现场图片</div>
          <img className="storage-photo" src="assets/query-storage-photo.png" alt="存放点现场照片" />
          <button className="query-primary" type="button">一键导航至存放点</button>
        </section>
      </PageBody>
    </>
  );
}

function QueryEmptyPage({ onBack }: { onBack: () => void }) {
  return (
    <>
      <TopBar title="查询结果" canBack onBack={onBack} />
      <PageBody>
        <div className="query-bg-layer" style={{ backgroundImage: 'url("assets/query-bg.png")' }} aria-hidden="true" />
        <img className="query-empty-img" src="assets/query-empty.png" alt="未找到该电动车" />
        <p className="query-notice">如车辆已被拖移，请联系辖区管理人员核对车牌信息。</p>
      </PageBody>
    </>
  );
}

function App() {
  const viewParam = new URLSearchParams(window.location.search).get("view");
  const initialView: View =
    viewParam === "login"
      ? "queryLogin"
      : viewParam === "queryResult"
        ? "queryResult"
        : viewParam === "queryEmpty"
          ? "queryEmpty"
          : "home";
  const [view, setView] = useState<View>(initialView);
  const [batches, setBatches] = useState(initialBatches);
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [selectedBatchId, setSelectedBatchId] = useState(initialBatches[0].id);
  const [deleteMode, setDeleteMode] = useState(false);
  const [showSheet, setShowSheet] = useState(false);
  const [permission, setPermission] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const selectedBatch = useMemo(() => batches.find((batch) => batch.id === selectedBatchId) ?? null, [batches, selectedBatchId]);

  const openBatch = (batch: Batch) => {
    setSelectedBatchId(batch.id);
    setView("batchDetail");
  };
  const backHome = () => {
    setDeleteMode(false);
    setShowSheet(false);
    setPermission(false);
    setConfirmSubmit(false);
    setView("home");
  };

  return (
    <main className="phone-wrap">
      <section className="figma-canvas" aria-label="违规电动车录入">
        {view === "home" ? (
          <HomePage
            batches={batches}
            onNavigate={setView}
            onDelete={(id) => setBatches((items) => items.filter((item) => item.id !== id))}
            onOpenBatch={openBatch}
          />
        ) : null}
        {view === "addVehicles" ? (
          <AddVehiclesPage
            vehicles={vehicles}
            onBack={backHome}
            onDelete={(id) => setVehicles((items) => items.filter((item) => item.id !== id))}
            onSubmit={() => setConfirmSubmit(true)}
            deleteMode={deleteMode}
          />
        ) : null}
        {view === "unload" ? (
          <UnloadPage
            onBack={backHome}
            onAddStorage={() => {
              setShowSheet(false);
              setView("storageForm");
            }}
            showSheet={showSheet}
            setShowSheet={setShowSheet}
          />
        ) : null}
        {view === "batchDetail" ? <BatchDetailPage onBack={backHome} /> : null}
        {view === "history" ? <HistoryPage onBack={backHome} /> : null}
        {view === "storageForm" ? (
          <StorageFormPage
            onBack={() => setView("unload")}
            permission={permission}
            setPermission={setPermission}
            onSaved={() => setView("storageAdded")}
          />
        ) : null}
        {view === "storageAdded" ? <StorageAddedPage onBack={() => setView("unload")} /> : null}
        {view === "queryLogin" ? (
          <QueryLoginPage onBack={backHome} onQuery={() => setView("queryResult")} onEmpty={() => setView("queryEmpty")} />
        ) : null}
        {view === "queryResult" ? <QueryResultPage onBack={() => setView("queryLogin")} /> : null}
        {view === "queryEmpty" ? <QueryEmptyPage onBack={() => setView("queryLogin")} /> : null}
        {confirmSubmit ? (
          <SubmitConfirm
            onCancel={() => setConfirmSubmit(false)}
            onContinue={() => {
              setConfirmSubmit(false);
              setDeleteMode(true);
            }}
          />
        ) : null}
        <div className="home-indicator" />
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
