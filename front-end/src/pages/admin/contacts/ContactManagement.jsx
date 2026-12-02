import { useEffect, useState } from 'react'
import { useTranslations } from '../../../admin/tailadmin/i18n'
import { Card } from '../../../admin/tailadmin/components/ui/card'
import { Button } from '../../../admin/tailadmin/components/ui/button'
import { ChatIcon } from '../../../admin/tailadmin/icons'
import MetricCard from '../../../admin/tailadmin/pages/main/dashboard/ecommerce/components/metrics/metric-card'
import ManagementPage from '../../../components/admin/management-page'
import SearchField from '../../../components/admin/search-field'
import SelectField from '../../../components/admin/select-field'
import Toolbar from '../../../components/admin/toolbar'
import Pagination from '../../../components/admin/pagination'
import FeedbackAlert from '../../../components/admin/feedback-alert'
import useDebouncedValue from '../../../hooks/useDebouncedValue.js'
import { siteContentService } from '../../../services/siteContentService.js'
import { CONTACT_STATUS } from '../../../config/content.js'
import ContactTable from './components/ContactTable.jsx'
import './ContactManagement.css'

const PAGE_SIZE = 10
const EMPTY_COUNTS = { unread: 0, read: 0, replied: 0, archived: 0 }

export default function ContactManagement() {
    const t = useTranslations('contentAdmin.contacts')
    const [contacts, setContacts] = useState([])
    const [counts, setCounts] = useState(EMPTY_COUNTS)
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [page, setPage] = useState(1)
    const [pagination, setPagination] = useState({ totalPages: 0, totalItems: 0 })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(true)
    const keyword = useDebouncedValue(search.trim(), 300)

    useEffect(() => {
        let active = true
        setLoading(true)
        siteContentService.listContacts({ page, limit: PAGE_SIZE, search: keyword, ...(status ? { status } : {}) })
            .then(response => {
                if (!active) return
                setError('')
                setContacts(response.data.items || [])
                setCounts({ ...EMPTY_COUNTS, ...(response.data.counts || {}) })
                setPagination(response.data.pagination || { totalPages: 0, totalItems: 0 })
            })
            .catch(e => { if (active) setError(e.message) })
            .finally(() => { if (active) setLoading(false) })
        return () => { active = false }
    }, [page, keyword, status])

    const total = Object.values(counts).reduce((sum, value) => sum + Number(value || 0), 0)
    const metrics = [
        ['total', total],
        [CONTACT_STATUS.UNREAD, counts.unread],
        [CONTACT_STATUS.READ, counts.read],
        [CONTACT_STATUS.REPLIED, counts.replied],
    ]

    return (
        <ManagementPage
            className="contact-management"
            title={t('title')}
            description={t('description')}
            statistics={metrics.map(([key, value]) => (
                <MetricCard key={key} icon={<ChatIcon />} title={t(`metrics.${key}`)} value={value} />
            ))}
        >
            <FeedbackAlert type="error">{error}</FeedbackAlert>
            <Card>
                <Toolbar className="content-toolbar--two">
                    <SearchField
                        label={t('searchLabel')}
                        placeholder={t('searchPlaceholder')}
                        value={search}
                        onChange={event => { setSearch(event.target.value); setPage(1) }}
                    />
                    <SelectField label={t('filterStatus')} value={status}
                        onChange={event => { setStatus(event.target.value); setPage(1) }}>
                        <option value="">{t('all')}</option>
                        {Object.values(CONTACT_STATUS).map(value => (
                            <option key={value} value={value}>{t(`status.${value}`)}</option>
                        ))}
                    </SelectField>
                    <Button type="button" variant="outline" onClick={() => { setSearch(''); setStatus(''); setPage(1) }}>
                        {t('reset')}
                    </Button>
                </Toolbar>
                <ContactTable contacts={contacts} loading={loading} />
                <div className="content-pagination">
                    <span>{t('showing', { count: contacts.length, total: pagination.totalItems || 0 })}</span>
                    <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
                </div>
            </Card>
        </ManagementPage>
    )
}
