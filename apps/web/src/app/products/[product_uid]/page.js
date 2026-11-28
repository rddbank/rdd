"use client";

import { ArrowLeft, Edit, Package, ShoppingCart } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadProduct() {
      try {
        const res = await fetch(`/api/products/${params.product_uid}`);
        const data = await res.json();

        if (res.ok) {
          setProduct(data.product);
        } else {
          setError(data.error || "Failed to load product");
        }
      } catch {
        setError("Failed to load product");
      } finally {
        setLoading(false);
      }
    }

    if (params.product_uid) {
      loadProduct();
    }
  }, [params.product_uid]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-9 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {Array.from({ length: 2 }, (_, i) => `card-skeleton-${i}`).map(
            (key) => (
              <Card key={key}>
                <CardHeader>
                  <Skeleton className="h-5 w-36" />
                </CardHeader>
                <CardContent className="space-y-4">
                  {Array.from(
                    { length: 6 },
                    (_, j) => `row-skeleton-${key}-${j}`,
                  ).map((rowKey) => (
                    <div key={rowKey} className="space-y-2">
                      <Skeleton className="h-3.5 w-20" />
                      <Skeleton className="h-4 w-40" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            ),
          )}
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="text-destructive mb-4">
          {error || "Product not found"}
        </div>
        <Button onClick={() => router.push("/products")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Products
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/products")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{product.title}</h1>
          <p className="text-sm text-muted-foreground">
            ID: {product.product_uid}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Product Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm text-muted-foreground">Title</div>
              <div className="font-medium">{product.title}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Price</div>
              <div className="font-medium">
                {product.price} {product.currency_symbol}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Quantity</div>
              <div className="font-medium">{product.quantity}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Network</div>
              <div className="font-medium">{product.network_id}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">
                Wallet Address
              </div>
              <div className="font-mono text-xs">{product.wallet_address}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Status</div>
              <div className="font-medium">
                {product.is_active ? "Active" : "Inactive"}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Created</div>
              <div className="text-sm">
                {new Date(product.created_at).toLocaleDateString()}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full" onClick={() => router.push(`/products`)}>
              <ShoppingCart className="h-4 w-4 mr-2" />
              Manage Transactions
            </Button>
            <Button
              className="w-full"
              variant="outline"
              onClick={() => router.push(`/products`)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Product
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
