
import React, { useContext } from 'react';
import { AppContext } from '../../App';
import { Package, ShoppingCart, MessageSquare, Tag, DollarSign } from 'lucide-react';
import AISalesInsights from './AISalesInsights';
import { useI18n } from '../../i18n/I18nProvider';
import SalesChart from './SalesChart';
import { Link } from 'react-router-dom';
import { useCurrency } from '../../hooks/useCurrency';
import CustomerPersonas from './CustomerPersonas';
import TrendForecaster from './TrendForecaster';


const AdminSummary: React.FC = () => {
    const context = useContext(AppContext);
    const { t } = useI18n();
    const { formatPrice } = useCurrency();

    const totalProducts = context?.products.length || 0;
    const totalOrders = context?.orders.length || 0;
    const totalRevenue = context?.orders.reduce((sum, order) => sum + order.total, 0) || 0;
    
    const stats = [
        { title: t('summary.totalRevenue'), value: formatPrice(totalRevenue), icon: DollarSign, color: 'bg-green-100 text-green-800' },
        { title: t('summary.totalOrders'), value: totalOrders, icon: ShoppingCart, color: 'bg-indigo-100 text-indigo-800' },
        { title: t('summary.totalProducts'), value: totalProducts, icon: Package, color: 'bg-sky-100 text-sky-800' },
    ];
    
    const recentActivities = [
        ...(context?.orders || []).slice(0, 2).map(o => ({ type: 'order' as const, data: o, date: new Date(o.date) })),
        ...(context?.reviews || []).slice(0, 2).map(r => ({ type: 'review' as const, data: r, date: new Date(r.date) }))
    ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 4);

    return (
        <div className="animate-fade-in space-y-8">
            <div>
                <h2 className="text-2xl font-serif text-stone-800 mb-6">{t('summary.title')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {stats.map((stat, index) => (
                        <div key={index} className="bg-white p-6 rounded-lg shadow-lg border border-stone-200 flex items-center">
                            <div className={`p-4 rounded-full me-4 ${stat.color}`}>
                                <stat.icon size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-stone-600">{stat.title}</p>
                                <p className="text-3xl font-bold text-stone-800">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-lg border border-stone-200">
                    <h3 className="text-xl font-serif text-stone-800 mb-4">{t('summary.salesChartTitle')}</h3>
                    <div className="h-64">
                         <SalesChart orders={context?.orders || []}/>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-lg border border-stone-200">
                     <h3 className="text-xl font-serif text-stone-800 mb-4">{t('summary.recentActivityTitle')}</h3>
                     <div className="space-y-4">
                        {recentActivities.length > 0 ? recentActivities.map((activity, index) => (
                            <div key={index} className="flex items-start">
                                <div className="p-2 bg-stone-100 rounded-full me-3 mt-1">
                                    {activity.type === 'order' ? <Tag size={16} className="text-indigo-600"/> : <MessageSquare size={16} className="text-yellow-600"/>}
                                </div>
                                <div className="text-sm">
                                    {activity.type === 'order' && <p>{t('summary.newOrder', { name: activity.data.customerName })}</p>}
                                    {activity.type === 'review' && <p>{t('summary.newReview', { name: activity.data.author })} <Link to={`/product/${activity.data.productId}`} className="text-indigo-600 hover:underline">({t('summary.viewProduct')})</Link></p>}
                                    <p className="text-xs text-stone-500">{activity.date.toLocaleDateString()}</p>
                                </div>
                            </div>
                        )) : <p className="text-sm text-stone-500">{t('summary.noRecentActivity')}</p>}
                     </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <AISalesInsights />
                <TrendForecaster />
            </div>
            
            <CustomerPersonas />

        </div>
    );
};

export default AdminSummary;