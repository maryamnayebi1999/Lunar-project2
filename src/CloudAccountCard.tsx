import { Cloud, CloudOff, LogOut, RefreshCw, DownloadCloud, UploadCloud, CheckCircle2, AlertCircle } from 'lucide-react'
import { useCloudSync, signInWithGoogle, signOutCloud, pushCloudNow, pullCloudNow } from './cloudSync'
import { fa } from './jalali'
import { usageBytes, quota } from './store'

function fmtTime(iso: string | null) {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    return `${fa(String(d.getHours()).padStart(2, '0'))}:${fa(String(d.getMinutes()).padStart(2, '0'))}`
  } catch {
    return ''
  }
}

export function CloudAccountCard({ compact = false }: { compact?: boolean }) {
  const cloud = useCloudSync()
  const u = usageBytes()
  const mbUsed = Math.round((u / 1048576) * 100) / 100
  const mbQuota = Math.max(50, Math.round(quota / 1048576))
  const busy = cloud.status === 'syncing' || cloud.status === 'auth-loading'

  return (
    <div className={compact ? 'cloud-card compact' : 'card cloud-card'}>
      <div className="row between" style={{ marginBottom: 8 }}>
        <div className="row" style={{ gap: 8 }}>
          <span className="cloud-ic-wrap">
            {cloud.user ? <Cloud size={18} /> : <CloudOff size={18} />}
          </span>
          <div>
            <b>همگام‌سازی ابری و حساب کاربری</b>
            <small style={{ display: 'block', opacity: 0.78 }}>
              تغییرات روی همهٔ دستگاه‌ها با ایمیل گوگل هم‌زمان می‌شود
            </small>
          </div>
        </div>
        {cloud.user && (
          <span className={`cloud-status-tag ${cloud.status}`}>
            {cloud.status === 'synced' && <CheckCircle2 size={13} />}
            {cloud.status === 'syncing' && <RefreshCw size={13} className="spin" />}
            {cloud.status === 'error' && <AlertCircle size={13} />}
            <span>
              {cloud.status === 'synced'
                ? 'هم‌زمان'
                : cloud.status === 'syncing'
                ? 'در حال همگام‌سازی'
                : cloud.status === 'error'
                ? 'خطا'
                : 'متصل'}
            </span>
          </span>
        )}
      </div>

      {!cloud.user ? (
        <div className="cloud-signed-out">
          <p className="cloud-desc">
            با ورود به حساب ایمیل گوگل، برنامهٔ امروز، باغ گل‌ها، اهداف، صندوق روز مبادا و تنظیماتت در فضای ابری ذخیره و بین موبایل، تبلت و لپ‌تاپ به‌صورت لحظه‌ای همگام می‌شوند.
          </p>
          <button
            type="button"
            className="btn cloud-google-btn"
            disabled={busy}
            onClick={() => signInWithGoogle()}
          >
            <Cloud size={17} />
            <span>{busy ? 'در حال اتصال…' : 'ورود با حساب گوگل'}</span>
          </button>
        </div>
      ) : (
        <div className="cloud-signed-in">
          <div className="cloud-user-row">
            {cloud.user.photoURL ? (
              <img src={cloud.user.photoURL} alt={cloud.user.displayName} className="cloud-avatar" referrerPolicy="no-referrer" />
            ) : (
              <div className="cloud-avatar fallback">{cloud.user.displayName.slice(0, 1)}</div>
            )}
            <div className="grow">
              <b className="ell">{cloud.user.displayName}</b>
              <small className="ell" style={{ direction: 'ltr', textAlign: 'right', display: 'block' }}>
                {cloud.user.email}
              </small>
            </div>
            <button type="button" className="btn sm ghost" onClick={() => signOutCloud()} title="خروج از حساب">
              <LogOut size={14} />
              <span>خروج</span>
            </button>
          </div>

          <div className="cloud-meta-line">
            <span className="num">
              حافظهٔ دستگاه: {fa(mbUsed)} مگابایت از {fa(mbQuota)} مگابایت
            </span>
            {cloud.lastSyncedAt && (
              <>
                <span className="sep">·</span>
                <span className="num">آخرین همگام‌سازی: {fmtTime(cloud.lastSyncedAt)}</span>
              </>
            )}
          </div>

          <div className="cloud-actions-row">
            <button type="button" className="btn sm" disabled={busy} onClick={() => pushCloudNow()}>
              <UploadCloud size={15} />
              <span>ارسال به ابر</span>
            </button>
            <button type="button" className="btn sm ghost" disabled={busy} onClick={() => pullCloudNow()}>
              <DownloadCloud size={15} />
              <span>بازیابی از ابر</span>
            </button>
          </div>
        </div>
      )}

      {cloud.error && (
        <small role="alert" className="warn" style={{ display: 'block', marginTop: 8, lineHeight: 1.6 }}>
          {cloud.error}
        </small>
      )}
    </div>
  )
}
