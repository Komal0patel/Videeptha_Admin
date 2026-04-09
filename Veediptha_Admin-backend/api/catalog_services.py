import pandas as pd
from io import BytesIO
from django.utils.text import slugify
from .models import MainCategory, SubCategory, Product
from decimal import Decimal

def export_catalog_to_excel():
    """Generates an Excel file with current catalog data."""
    products = Product.objects.all()
    main_cats = {str(c.id): c.name for c in MainCategory.objects.all()}
    sub_cats = {str(c.id): c for c in SubCategory.objects.all()}
    
    data = []
    for p in products:
        sub_cat = sub_cats.get(p.subcategory_id)
        main_cat_name = main_cats.get(p.main_category_id, 'Uncategorized')
        sub_cat_name = sub_cat.name if sub_cat else 'No Sub-cat'
        
        data.append({
            'Main Category': main_cat_name,
            'Sub Category': sub_cat_name,
            'Product Name': p.name,
            'Price (per 100g/ml)': float(p.price),
            'Stock (Kg/L)': float(p.stock),
            'Description': p.description,
            'Is Active': 'Yes' if p.is_active else 'No',
            'Media Hidden': 'Yes' if p.is_media_hidden else 'No'
        })
        
    df = pd.DataFrame(data)
    
    # If no data, provide an empty template with columns
    if df.empty:
        df = pd.DataFrame(columns=[
            'Main Category', 'Sub Category', 'Product Name', 
            'Price (per 100g/ml)', 'Stock (Kg/L)', 'Description', 
            'Is Active', 'Media Hidden'
        ])
        
    output = BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df.to_excel(writer, index=False, sheet_name='Catalog')
        
    output.seek(0)
    return output

def import_catalog_from_excel(file):
    """Processes an uploaded Excel to update/add products and categories."""
    df = pd.read_excel(file)
    results = {'created': 0, 'updated': 0, 'errors': []}
    
    for index, row in df.iterrows():
        try:
            main_cat_name = str(row['Main Category']).strip()
            sub_cat_name = str(row['Sub Category']).strip()
            prod_name = str(row['Product Name']).strip()
            price = Decimal(str(row['Price (per 100g/ml)']))
            stock = Decimal(str(row['Stock (Kg/L)']))
            desc = str(row['Description']) if pd.notna(row['Description']) else ""
            is_active = str(row['Is Active']).lower() == 'yes'
            is_media_hidden = str(row['Media Hidden']).lower() == 'yes'
            
            # 1. Main Category
            main_cat, _ = MainCategory.objects.get_or_create(
                name=main_cat_name,
                defaults={'slug': slugify(main_cat_name), 'is_active': True}
            )
            
            # 2. Sub Category
            sub_cat, _ = SubCategory.objects.get_or_create(
                name=sub_cat_name,
                main_category_id=str(main_cat.id),
                defaults={'slug': slugify(sub_cat_name), 'is_active': True}
            )
            
            # 3. Product
            product, created = Product.objects.get_or_create(
                name=prod_name,
                subcategory_id=str(sub_cat.id),
                defaults={
                    'main_category_id': str(main_cat.id),
                    'price': price,
                    'stock': stock,
                    'description': desc,
                    'is_active': is_active,
                    'is_media_hidden': is_media_hidden,
                    'category_ids': [str(sub_cat.id)]
                }
            )
            
            if not created:
                product.price = price
                product.stock = stock
                product.description = desc
                product.is_active = is_active
                product.is_media_hidden = is_media_hidden
                product.main_category_id = str(main_cat.id)
                product.save()
                results['updated'] += 1
            else:
                results['created'] += 1
                
        except Exception as e:
            results['errors'].append(f"Row {index + 2}: {str(e)}")
            
    return results
