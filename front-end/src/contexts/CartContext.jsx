import { env } from "@/config/env";
import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    useCallback,
} from 'react';

import { useAuth } from './AuthContext';
import cartService from '../services/cartService';

const CartContext = createContext(null);

const BACKEND_URL = env.backendBaseUrl;

const getResponseData = (response) => {
    return response?.data?.data
        ?? response?.data
        ?? response;
};

const normalizeImage = (image) => {
    if (!image) return '';

    if (
        image.startsWith('http://') ||
        image.startsWith('https://')
    ) {
        return image;
    }

    return `${BACKEND_URL}/${image.replace(/^\/+/, '')}`;
};

const normalizeCartItem = (item) => {
    const product = item.product ?? item;

    return {
        // ID của dòng sản phẩm trong giỏ hàng
        id: Number(
            item.id ??
            item.cartItemId ??
            item.cart_item_id
        ),

        // ID sản phẩm gốc
        productId: Number(
            item.productId ??
            item.product_id ??
            product.id
        ),

        name:
            item.productName ??
            item.product_name ??
            product.name ??
            '',

        price: Number(
            item.productPrice ??
            item.product_price ??
            product.price ??
            item.price ??
            0
        ),

        image: normalizeImage(
            item.thumbnailImage ??
            item.thumbnail_image ??
            product.thumbnail ??
            product.image ??
            item.image
        ),

        stock: Number(
            item.stockQuantity ??
            item.stock_quantity ??
            product.stock ??
            product.stock_quantity ??
            item.stock ??
            0
        ),

        quantity: Number(item.quantity ?? 1),
    };
};

const normalizeCart = (response) => {
    const data = getResponseData(response);

    const rawItems =
        data?.items ??
        data?.cartItems ??
        data?.cart_items ??
        data?.cart?.items ??
        [];

    return Array.isArray(rawItems)
        ? rawItems.map(normalizeCartItem)
        : [];
};

export function CartProvider({ children }) {
    const { isAuthenticated, loading: authLoading } = useAuth();

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Lấy giỏ hàng từ backend
    const fetchCart = useCallback(async () => {
        if (!isAuthenticated) {
            setItems([]);
            return;
        }

        try {
            setLoading(true);
            setError('');

            const response = await cartService.getCart();
            setItems(normalizeCart(response));
        } catch (err) {
            console.error('Không thể lấy giỏ hàng:', err);
            setError(err.message || 'Không thể tải giỏ hàng.');
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);

    // Khi trạng thái đăng nhập thay đổi
    useEffect(() => {
        if (authLoading) return;

        if (isAuthenticated) {
            fetchCart();
        } else {
            setItems([]);
            setError('');
        }
    }, [isAuthenticated, authLoading, fetchCart]);

    // Thêm sản phẩm
    const addToCart = async (product, quantity = 1) => {
        if (!isAuthenticated) {
            throw new Error('Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng.');
        }

        if (!product?.id) {
            throw new Error('Sản phẩm không hợp lệ.');
        }

        if (Number(product.stock) <= 0) {
            throw new Error('Sản phẩm hiện đã hết hàng.');
        }

        await cartService.addItem(product.id, quantity);
        await fetchCart();
    };

    // Xóa một sản phẩm khỏi giỏ
    const removeFromCart = async (id) => {
        await cartService.removeItem(id);
        await fetchCart();
    };

    // Cập nhật số lượng
    const updateQuantity = async (id, quantity) => {
        const item = items.find(
            (item) => item.id === Number(id)
        );

        if (!item) return;

        const nextQuantity = Math.max(
            1,
            Math.min(Number(quantity), item.stock)
        );

        await cartService.updateItem(id, nextQuantity);
        await fetchCart();
    };

    // Xóa toàn bộ giỏ hàng
    const clearCart = async () => {
        await cartService.clear();
        setItems([]);
    };

    // Tổng số lượng sản phẩm
    const cartCount = useMemo(() => {
        return items.reduce(
            (total, item) => total + item.quantity,
            0
        );
    }, [items]);

    // Tổng tiền
    const cartTotal = useMemo(() => {
        return items.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );
    }, [items]);

    const value = useMemo(() => ({
        items,
        cartCount,
        cartTotal,
        loading,
        error,
        fetchCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
    }), [
        items,
        cartCount,
        cartTotal,
        loading,
        error,
        fetchCart,
    ]);

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error(
            'useCart phải được sử dụng bên trong CartProvider'
        );
    }

    return context;
}