"""Map each catalog product to a file in the project /pictures folder."""

PICTURES_DIR_NAME = "pictures"

# filename in Skincare/pictures/ → product name in database
PRODUCT_PICTURE_FILES = {
    "Loreal Toleriane Hydrating Gentle Cleanser": "mop.jpg",
    "Loreal Effaclar Purifying Foaming Gel": "fa.jpg",
    "Loreal Hyalu B5 Pure Hyaluronic Acid Serum": "se.jpg",
    "Loreal Toleriane Double Repair Face Moisturizer": "mo.jpg",
    "Loreal Anthelios Melt-In Milk SPF 60": "su.jpg",
    "Loreal Effaclar Duo Dual Action Acne Treatment": "d.jpg",
}


def picture_url(filename: str) -> str:
    return f"/{PICTURES_DIR_NAME}/{filename}"
