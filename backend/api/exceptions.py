from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        return None

    data = response.data
    if isinstance(data, dict) and "code" in data and "message" in data:
        return response

    message = "Une erreur est survenue."
    code = "API_ERROR"
    details = None

    if isinstance(data, dict):
        if "detail" in data:
            message = str(data["detail"])
            if hasattr(data["detail"], "code"):
                code = str(data["detail"].code).upper()
        else:
            code = "VALIDATION_ERROR"
            message = "Les données envoyées sont invalides."
            details = data
    elif isinstance(data, list) and data:
        message = str(data[0])

    payload = {"code": code, "message": message}
    if details is not None:
        payload["details"] = details

    response.data = payload
    return response
