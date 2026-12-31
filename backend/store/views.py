import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout

from .models import Product, Customer, Order, OrderItem


# SHOW PRODUCTS
def product_list(request):
    products = Product.objects.all()
    data = []

    for product in products:
        data.append({
            "id": product.id,
            "name": product.name,
            "price": float(product.price),
            "description": product.description
        })

    return JsonResponse(data, safe=False)


# PLACE ORDER
@csrf_exempt
def place_order(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            customer = Customer.objects.create(
                name=data["name"],
                email=data["email"],
                phone=data["phone"],
                address=data["address"]
            )

            order = Order.objects.create(
                customer=customer,
                total_price=data["total"]
            )

            for item in data["products"]:
                OrderItem.objects.create(
                    order=order,
                    product_name=item["productName"],
                    price=item["productPrice"],
                    quantity=1
                )

            return JsonResponse({
                "message": "Order placed successfully!",
                "order_id": order.id
            })

        except Exception as e:
            return JsonResponse({"error": str(e)}, status=400)

    return JsonResponse({"error": "POST method required"}, status=405)


# REGISTER USER
@csrf_exempt
def register_user(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            username = data.get("username")
            email = data.get("email")
            password = data.get("password")

            if not username or not email or not password:
                return JsonResponse({
                    "error": "All fields are required"
                }, status=400)

            if User.objects.filter(username=username).exists():
                return JsonResponse({
                    "error": "Username already exists"
                }, status=400)

            user = User.objects.create_user(
                username=username,
                email=email,
                password=password
            )

            return JsonResponse({
                "message": "Registration successful!",
                "username": user.username
            })

        except Exception as e:
            return JsonResponse({"error": str(e)}, status=400)

    return JsonResponse({"error": "POST method required"}, status=405)


# LOGIN USER
@csrf_exempt
def login_user(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            username = data.get("username")
            password = data.get("password")

            user = authenticate(
                request,
                username=username,
                password=password
            )

            if user is not None:
                login(request, user)

                return JsonResponse({
                    "message": "Login successful!",
                    "username": user.username
                })

            return JsonResponse({
                "error": "Invalid username or password"
            }, status=401)

        except Exception as e:
            return JsonResponse({"error": str(e)}, status=400)

    return JsonResponse({"error": "POST method required"}, status=405)


# LOGOUT USER
@csrf_exempt
def logout_user(request):
    if request.method == "POST":
        logout(request)

        return JsonResponse({
            "message": "Logout successful!"
        })

    return JsonResponse({"error": "POST method required"}, status=405)